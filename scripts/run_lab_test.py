"""Post-submission MovieLens evaluation. Run from the repository root with python -m scripts.run_lab_test OUTPUT_DIR."""
import hashlib
import json
import math
import random
import subprocess
import sys
from collections import Counter
from datetime import datetime, timezone
from itertools import islice
from pathlib import Path
from time import perf_counter

import numpy as np
import pyarrow.dataset as ds

from recommender.als.delivery import get_delivery_service
from recommender.hybrid.fusion import popularity_kg_rrf_fusion, reciprocal_rank_fusion, weighted_score_fusion
from recommender.kg.content_based_baseline import ContentBasedRecommender
from recommender.kg.embedded_graph import EmbeddedKnowledgeGraph
from recommender.kg.scorer import PathBasedScorer

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data/processed"
KS = (5, 10, 20)
MODELS = ("popularity", "kg", "popkg")


def save(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, allow_nan=False), encoding="utf8")


def run(out):
    out.mkdir(parents=True, exist_ok=False)
    meta = dict(experiment_id=out.name, dataset_split="test", evaluated_users=2000,
                random_seed=42, candidate_catalog_size=62423, positive_rating_threshold=3.5,
                execution_timestamp=datetime.now(timezone.utc).isoformat(),
                git_commit=subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip(),
                runner_sha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
                artifact_source="per_user_predictions.jsonl", verification_status="Reproduced · supplemental run",
                sampling="Python random.sample sorted IDs, separate Random(42) for 8000 disjoint neighbors; loader adds 1,2,3",
                algorithm_ids=MODELS, data_source="data/processed/manifest.json",
                hyperparameters=dict(pool=50, rrf_k=60, kg=[0.35,0.45,0.20], genome_tags=20, neighbors=50,
                                     als_rank=8, als_reg=0.3, als_iterations=10, weighted=[0.1,0.9]),
                latency_scope={"popularity":"candidate generation","kg":"candidate generation with evidence","popkg":"fusion only"})
    save(out / "frozen.json", meta)
    test = ds.dataset(DATA / "splits/test", format="parquet").to_table().to_pylist()
    targets = {r["userId"]: r for r in test if r["rating"] >= 3.5}
    assert len(test) == len(set(r["userId"] for r in test)) == 162541 and len(targets) == 111211
    users = random.Random(42).sample(sorted(targets), 2000)
    universe = {r["userId"] for r in test}
    peers = random.Random(42).sample(sorted(universe.difference(users)), 8000)
    save(out / "cohort.json", dict(users=users, neighbors=peers))
    graph = EmbeddedKnowledgeGraph()
    graph.load_from_parquet(DATA, max_users=10000, target_user_ids=set(users + peers))
    assert len(graph.movies) == 62423
    meta["graph_user_count"] = len(graph.users)
    meta["graph_counts"] = graph.get_counts()
    validation = {r["userId"]:r["movieId"] for r in ds.dataset(DATA / "splits/validation",format="parquet").to_table().to_pylist()}
    counts = Counter()
    for batch in ds.dataset(DATA / "splits/train", format="parquet").to_batches(columns=["movieId"]):
        ids, n = np.unique(batch.column(0).to_numpy(), return_counts=True)
        counts.update(dict(zip(ids.tolist(), n.tolist())))
    ordered = sorted(counts, key=lambda m: (-counts[m], m))
    tail = set(sorted(graph.movies, key=lambda m: (-counts[m], m))[math.ceil(len(graph.movies)*.2):])
    examples = []
    scorer = PathBasedScorer()
    totals = {m:{k:dict(hits=0, ndcg=0., mrr=0., unique=set()) for k in KS} for m in MODELS}
    latencies = {m:[] for m in MODELS}
    with (out / "per_user_predictions.jsonl").open("x", encoding="utf8") as file:
        for idx, uid in enumerate(users):
            target = targets[uid]["movieId"]
            seen = set(graph.user_rated_movie[uid]) | {validation[uid]}
            start = perf_counter()
            pop = [dict(movieId=m, raw_score=counts[m], rank=i) for i,m in enumerate(islice((m for m in ordered if m not in seen),50),1)]
            t1 = perf_counter()
            kg = scorer.compute_user_candidates(uid, graph, seen, top_n=50)
            t2 = perf_counter()
            hybrid = popularity_kg_rrf_fusion(pop, kg, top_n=20)
            t3 = perf_counter()
            ranked = dict(zip(MODELS,(pop,kg,hybrid)))
            record = dict(userId=uid, target=target, rating=targets[uid]["rating"], predictions={})
            for model, duration in zip(MODELS,(t1-start,t2-t1,t3-t2)):
                ids = [r["movieId"] for r in ranked[model][:20]]
                assert len(ids)==len(set(ids)) and seen.isdisjoint(ids) and all(m in graph.movies for m in ids)
                rank = ids.index(target)+1 if target in ids else None
                ms = duration*1000
                latencies[model].append(ms)
                record["predictions"][model] = dict(movieIds=ids, rank=rank, hits={k:bool(rank and rank<=k) for k in KS}, latency_ms=ms)
                for k, s in totals[model].items():
                    s["unique"].update(ids[:k])
                    if rank and rank <= k:
                        s["hits"] += 1
                        s["ndcg"] += 1/math.log2(1+rank)
                        s["mrr"] += 1/rank
            file.write(json.dumps(record)+"\n")
            if idx < 6:
                als = get_delivery_service().recommend(uid, top_n=50, custom_seen=seen)
                ranked.update(als=als, cbf=ContentBasedRecommender().recommend(uid,graph,20,seen),
                              rrf=reciprocal_rank_fusion(als,kg,top_n=20),
                              weighted=weighted_score_fusion(als,kg,0.1,0.9,top_n=20))
                example = dict(userId=uid,target=target,rating=record["rating"], anchors=len(graph.get_user_liked_movies(uid)),
                               als_factor=bool(als), lists={}, movies={})
                for m, rows in ranked.items():
                    example["lists"][m] = [r["movieId"] for r in rows[:20]]
                    for r in rows[:20]:
                        mid = r["movieId"]
                        movie = example["movies"].setdefault(mid,dict(title=graph.movies[mid]["title"],genres=sorted(graph.movie_in_genre[mid]),
                                      count=counts[mid], tail=mid in tail))
                        if m=="kg":
                            movie["evidence"]=r.get("evidence",[])
                examples.append(example)
                save(out / "examples.json", dict(metadata=meta,train_count=counts.total(),genres=len(graph.genres),users=examples))
            if idx%100==0:
                print(idx+1, flush=True)
    rows = []
    for model in MODELS:
        metrics = {}
        for k,s in totals[model].items():
            metrics[k]=dict(hr=s["hits"]/len(users), ndcg=s["ndcg"]/len(users),mrr=s["mrr"]/len(users),coverage=len(s["unique"]))
        rows.append(dict(algorithm_id=model, metrics=metrics, latency=np.percentile(latencies[model],[50,95]).tolist()))
    save(out / "summary.json", dict(**meta,rows=rows))


if __name__=="__main__":
    run(Path(sys.argv[1]))

