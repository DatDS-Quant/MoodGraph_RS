#!/usr/bin/env python3
"""
MoodGraph: Thuc nghiem doi chung Hybrid Popularity + Knowledge Graph (RRF k=60)
Chay truc tiep tren du lieu Validation (Leave-1-Last) va so sanh voi Popularity Count, KG (P1+P2+P3).
"""

from __future__ import annotations

import argparse
import json
import math
import sys
import time
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Set

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import pyarrow.dataset as ds

from recommender.als.delivery import get_delivery_service
from recommender.kg.config import load_kg_config
from recommender.kg.data_access import DataAccess
from recommender.kg.import_graph import InMemoryGraph, import_pilot_data
from recommender.kg.recommend import recommend_kg
from recommender.hybrid.fusion import popularity_kg_rrf_fusion


def compute_hr_at_k(target_id: int, recs: List[int], k: int) -> float:
    return 1.0 if target_id in recs[:k] else 0.0


def compute_ndcg_at_k(target_id: int, recs: List[int], k: int) -> float:
    top_k = recs[:k]
    if target_id in top_k:
        rank = top_k.index(target_id) + 1
        return 1.0 / math.log2(rank + 1)
    return 0.0


def compute_mrr_at_k(target_id: int, recs: List[int], k: int) -> float:
    top_k = recs[:k]
    if target_id in top_k:
        rank = top_k.index(target_id) + 1
        return 1.0 / rank
    return 0.0


def run_benchmark(num_users: int = 200, top_k: int = 10, rrf_k: int = 60) -> Dict[str, Any]:
    cfg = load_kg_config()
    data_root = cfg.data_root
    user_cohort = list(range(1, num_users + 1))

    # 1. Nap Validation targets
    val_ds = ds.dataset(str(data_root / "splits/validation"), format="parquet")
    scanner = val_ds.scanner(
        columns=["userId", "movieId", "rating"],
        filter=ds.field("userId").isin(user_cohort),
    )
    val_data: Dict[int, Dict[str, Any]] = {}
    for batch in scanner.to_batches():
        d = batch.to_pydict()
        for i in range(batch.num_rows):
            uid = int(d["userId"][i])
            val_data[uid] = {
                "movieId": int(d["movieId"][i]),
                "rating": float(d["rating"][i]),
            }

    positive_users = [
        uid for uid in user_cohort
        if uid in val_data and val_data[uid]["rating"] >= 3.5
    ]

    # 2. Nap do thi KG va lich su Train
    graph = InMemoryGraph()
    data_access = DataAccess(data_root)
    import_pilot_data(graph, data_access, user_cohort=set(user_cohort), top_m=cfg.tag_top_m)

    als_svc = get_delivery_service()
    als_svc._load_csr_if_available()
    if als_svc._csr_mids is not None:
        pop_counts = Counter(als_svc._csr_mids)
        sorted_pop = [(int(mid), int(cnt)) for mid, cnt in pop_counts.most_common(500)]
    else:
        sorted_pop = [(int(m), 1) for m in list(graph.movies.keys())[:500]]

    # 3. Chay 3 mo hinh doi chung: Popularity, KG, Hybrid Popularity + KG (RRF)
    results = {
        "Popularity Count": {"hits": 0, "ndcg": 0.0, "mrr": 0.0, "cov": set()},
        "KG P1+P2+P3": {"hits": 0, "ndcg": 0.0, "mrr": 0.0, "cov": set()},
        f"Hybrid Popularity + KG (RRF k={rrf_k})": {"hits": 0, "ndcg": 0.0, "mrr": 0.0, "cov": set()},
    }

    t0 = time.perf_counter()
    for uid in positive_users:
        target_mid = val_data[uid]["movieId"]
        seen = als_svc.get_train_seen_for_user(uid)

        pop_filtered = [(mid, cnt) for mid, cnt in sorted_pop if mid not in seen][:50]
        pop_cands = [
            {"movieId": mid, "raw_score": float(cnt), "rank": idx + 1}
            for idx, (mid, cnt) in enumerate(pop_filtered)
        ]
        kg_cands = recommend_kg(user_id=uid, top_n=50, exclude_movie_ids=seen, graph=graph)

        hybrid_cands = popularity_kg_rrf_fusion(
            candidates_popularity=pop_cands,
            candidates_kg=kg_cands,
            rrf_k=rrf_k,
            top_n=top_k,
        )

        rec_map = {
            "Popularity Count": [int(c["movieId"]) for c in pop_cands[:top_k]],
            "KG P1+P2+P3": [int(c["movieId"]) for c in kg_cands[:top_k]],
            f"Hybrid Popularity + KG (RRF k={rrf_k})": [int(c["movieId"]) for c in hybrid_cands[:top_k]],
        }

        for name, rec_ids in rec_map.items():
            results[name]["hits"] += int(compute_hr_at_k(target_mid, rec_ids, top_k))
            results[name]["ndcg"] += compute_ndcg_at_k(target_mid, rec_ids, top_k)
            results[name]["mrr"] += compute_mrr_at_k(target_mid, rec_ids, top_k)
            results[name]["cov"].update(rec_ids)

    elapsed = time.perf_counter() - t0
    denom = len(positive_users)
    summary = {
        "num_users_requested": num_users,
        "positive_denominator": denom,
        "top_k": top_k,
        "rrf_k": rrf_k,
        "elapsed_sec": round(elapsed, 2),
        "models": [],
    }
    for name, stats in results.items():
        summary["models"].append({
            "model_name": name,
            "hits": stats["hits"],
            "HR@10": round(stats["hits"] / denom, 4) if denom else 0.0,
            "NDCG@10": round(stats["ndcg"] / denom, 4) if denom else 0.0,
            "MRR@10": round(stats["mrr"] / denom, 4) if denom else 0.0,
            "Catalog_Coverage@10": len(stats["cov"]),
        })

    out_path = PROJECT_ROOT / "docs/phase4/popularity_kg_benchmark_results.json"
    out_path.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--users", type=int, default=200)
    parser.add_argument("--k", type=int, default=10)
    args = parser.parse_args()
    res = run_benchmark(num_users=args.users, top_k=args.k)
    print(json.dumps(res, indent=2, ensure_ascii=False))
