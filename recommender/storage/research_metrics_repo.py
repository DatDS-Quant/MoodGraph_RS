"""
MoodGraph Giai đoạn 5: Kho lưu trữ Báo cáo Thực nghiệm và Nguồn gốc Dữ liệu (Research Metrics & Provenance Repository).
Cung cấp quyền truy xuất các kết quả kiểm định offline đã được xác thực, hồ sơ độ trễ (latency profiles),
và siêu dữ liệu hệ thống (metadata) từ các tệp artifact của Giai đoạn 4.
"""

from __future__ import annotations

import json
import logging
import os
import platform
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

logger = logging.getLogger("recommender.storage.research_metrics_repo")


class ResearchMetricsRepository:
    """
    Kho lưu trữ tải và cung cấp kết quả thực nghiệm và siêu dữ liệu đã được xác thực.
    Đọc trực tiếp các tệp kết quả JSON từ thư mục docs/phase4 và artifacts/als.
    """

    def __init__(self, workspace_root: Optional[Path] = None):
        self.workspace_root = workspace_root or Path(__file__).resolve().parents[2]
        self._validation_results: Optional[Dict[str, Any]] = None
        self._latency_profile: Optional[Dict[str, Any]] = None
        self._provenance_data: Optional[Dict[str, Any]] = None
        self._load_data()

    def _load_data(self) -> None:
        """Tải các tệp cấu trúc JSON artifact kết quả thực nghiệm từ Giai đoạn 4."""
        # 1. Tải kết quả kiểm định mở rộng trên tập Validation
        val_path = self.workspace_root / "docs" / "phase4" / "expanded_validation_results.json"
        if val_path.exists():
            try:
                with open(val_path, "r", encoding="utf-8") as f:
                    self._validation_results = json.load(f)
                logger.info(f"Loaded validation results from {val_path}")
            except Exception as e:
                logger.warning(f"Failed to read validation results: {e}")
        else:
            logger.warning(f"Validation results not found at {val_path}")

        # 2. Tải hồ sơ đo kiểm độ trễ truy vấn (Latency Benchmarks)
        lat_path = self.workspace_root / "docs" / "phase4" / "hardening_latency_profile.json"
        if lat_path.exists():
            try:
                with open(lat_path, "r", encoding="utf-8") as f:
                    self._latency_profile = json.load(f)
                logger.info(f"Loaded latency profile from {lat_path}")
            except Exception as e:
                logger.warning(f"Failed to read latency profile: {e}")

        # 3. Tải nguồn gốc mô hình Spark ALS (Provenance Metadata)
        prov_path = self.workspace_root / "artifacts" / "als" / "m08" / "m08_model_provenance.json"
        if prov_path.exists():
            try:
                with open(prov_path, "r", encoding="utf-8") as f:
                    self._provenance_data = json.load(f)
                logger.info(f"Loaded ALS provenance from {prov_path}")
            except Exception as e:
                logger.warning(f"Failed to read ALS provenance: {e}")

    def get_registered_models(self) -> List[Dict[str, Any]]:
        """Trả về danh mục toàn bộ các mô hình gợi ý có sẵn trong Chế độ Nghiên cứu (Mode B Lab)."""
        return [
            {
                "model_id": "als",
                "model_family": "ALS",
                "version": "ALS_R8_REG0.3_ITER10",
                "display_name": "Spark ALS Collaborative Filtering Champion",
                "status": "CHAMPION",
                "hyperparameters": {
                    "rank": 8,
                    "regParam": 0.3,
                    "maxIter": 10,
                    "coldStartStrategy": "drop",
                },
                "description": "Factorization matrix model trained on 24.6M ratings using Spark ALS.",
                "capabilities": ["collaborative_filtering", "latent_similarity", "high_throughput"],
            },
            {
                "model_id": "kg",
                "model_family": "KNOWLEDGE_GRAPH",
                "version": "P1_P2_P3_V1",
                "display_name": "Knowledge Graph Multi-Hop Semantic Recommender",
                "status": "CANDIDATE",
                "hyperparameters": {
                    "metapaths": ["P1_GENRE", "P2_GENOME", "P3_COLLABORATIVE"],
                    "top_m_tags": 20,
                    "weights": [0.35, 0.45, 0.20],
                },
                "description": "Graph-based structural path traversal linking user taste, genres, and genome tags.",
                "capabilities": ["explainability", "semantic_diversity", "serendipity"],
            },
            {
                "model_id": "hybrid_rrf",
                "model_family": "HYBRID",
                "version": "RRF_K60",
                "display_name": "Hybrid Reciprocal Rank Fusion (k=60)",
                "status": "CHAMPION",
                "hyperparameters": {
                    "strategy": "rrf",
                    "rrf_k": 60,
                    "candidate_pool_size": 50,
                },
                "description": "Rank-based fusion invariant to raw score scale differences between ALS and KG.",
                "capabilities": ["robust_ranking", "zero_leakage_fusion", "explainable_blend"],
            },
            {
                "model_id": "hybrid_weighted",
                "model_family": "HYBRID",
                "version": "WEIGHTED_50_50",
                "display_name": "Hybrid Score-Weighted Linear Fusion (0.5/0.5)",
                "status": "CANDIDATE",
                "hyperparameters": {
                    "strategy": "weighted",
                    "weight_als": 0.5,
                    "weight_kg": 0.5,
                    "imputation": "zero",
                },
                "description": "Direct linear score weighting with min-max normalization and zero-imputation.",
                "capabilities": ["tunable_weights", "fine_grained_scoring"],
            },
            {
                "model_id": "popularity",
                "model_family": "BASELINE",
                "version": "M03_POPULARITY",
                "display_name": "Global Rating Popularity Baseline",
                "status": "BASELINE",
                "hyperparameters": {
                    "ranking_metric": "rating_count",
                },
                "description": "Non-personalized frequency baseline scoring most frequently rated movies in Train.",
                "capabilities": ["cold_start_fallback", "benchmark_baseline"],
            },
            dict(model_id="cbf", model_family="BASELINE", version="genre_genome", display_name="CBF Genre + Genome",
                 status="BASELINE", hyperparameters={"genre": 0.4, "genome": 0.6}, description="Content cosine similarity", capabilities=["content"]),
            dict(model_id="popkg", model_family="HYBRID", version="RRF_K60", display_name="Hybrid Popularity + KG",
                 status="EXTENDED", hyperparameters={"rrf_k": 60, "pool": 50}, description="Train counts and KG", capabilities=["rank_fusion"]),
        ]

    def get_metrics_comparison(self, split: str = "validation", metric_group: str = "all") -> Dict[str, Any]:
        """
        Trả về bảng so sánh chi tiết các chỉ số đánh giá (HR, NDCG, MRR, Coverage) được trích xuất
        từ kết quả kiểm định chính thức của Giai đoạn 4.
        """
        if split != "validation" or not self._validation_results:
            return {
                "provenance": "Unavailable",
                "evaluation_users_count": 0,
                "metrics": [],
                "total_cohort_users": 0, "latency_benchmarks": [],
                "scientific_note": "Unavailable in this validation endpoint. See /demo/research/registry.json",
            }

        models_data = {}
        for model in self._validation_results.get("models", []):
            models_data.setdefault(model["strategy"], model)

        als_m = models_data.get("als_only", {}).get("metrics", {})
        kg_m = models_data.get("kg_only", {}).get("metrics", {})
        rrf_m = models_data.get("rrf", {}).get("metrics", {})
        weighted_m = models_data.get("weighted", {}).get("metrics", {})

        metric_definitions = [
            ("HR@5", "Hit Rate @ 5", "ranking"),
            ("NDCG@5", "Normalized Discounted Cumulative Gain @ 5", "ranking"),
            ("MRR@5", "Mean Reciprocal Rank @ 5", "ranking"),
            ("HR@10", "Hit Rate @ 10", "ranking"),
            ("NDCG@10", "Normalized Discounted Cumulative Gain @ 10", "ranking"),
            ("MRR@10", "Mean Reciprocal Rank @ 10", "ranking"),
            ("HR@20", "Hit Rate @ 20", "ranking"),
            ("NDCG@20", "Normalized Discounted Cumulative Gain @ 20", "ranking"),
            ("MRR@20", "Mean Reciprocal Rank @ 20", "ranking"),
            ("Catalog_Coverage@10", "Catalog Coverage @ 10 (Unique Items)", "beyond_accuracy"),
            ("Catalog_Coverage@20", "Catalog Coverage @ 20 (Unique Items)", "beyond_accuracy"),
        ]

        metrics_list = []
        for key, display, group in metric_definitions:
            if metric_group != "all" and group != metric_group:
                continue

            v_als = als_m.get(key)
            v_kg = kg_m.get(key)
            v_rrf = rrf_m.get(key)
            v_weighted = weighted_m.get(key)

            scores = {"ALS": v_als, "KG": v_kg, "Hybrid RRF": v_rrf, "Hybrid Weighted": v_weighted}
            available = {m: v for m, v in scores.items() if v is not None}
            best_m = max(available, key=available.get) if available else None

            metrics_list.append({
                "metric_name": key,
                "display_name": display,
                "group": group,
                "als_champion_score": v_als,
                "kg_only_score": v_kg,
                "hybrid_rrf_score": v_rrf,
                "hybrid_weighted_score": v_weighted,
                "best_model": best_m,
            })

        latency_benchmarks = []
        if self._latency_profile:
            measured = self._latency_profile.get("api_latency_ms", {})
            for mode in ("cold", "warm"):
                latency_benchmarks.append({
                    "strategy": f"Hybrid RRF Pipeline ({mode})",
                    **{f"{p}_ms": measured.get(f"{mode}_{p}") for p in ("p50", "p95", "p99")},
                    "cache_hit_p95_ms": None,
                })
        return {
            "provenance": "Phase 4 Expanded Validation (Leave-1-Last on Positive Cohort)",
            "evaluation_users_count": self._validation_results.get("models", [{}])[0].get("positive_denominator", 132),
            "total_cohort_users": self._validation_results.get("models", [{}])[0].get("total_users", 200),
            "metrics": metrics_list,
            "latency_benchmarks": latency_benchmarks,
            "scientific_note": (
                "Scientific finding: On this 200-user validation cohort, Knowledge Graph (P1+P2+P3) "
                "achieved higher Hit Rate and NDCG than ALS and Hybrid RRF. "
                "Hybrid RRF provides greater catalog coverage and balanced multi-source diversity."
            ),
        }

    def get_system_metadata(self) -> Dict[str, Any]:
        """
        Trả về siêu dữ liệu toàn diện về kích thước tập dữ liệu, nguồn gốc phân chia tập split,
        kích thước mô hình và môi trường thực thi.
        """
        return {
            "dataset_name": "MovieLens 25M (ml-25m)",
            "total_ratings": 25000095,
            "split_provenance": {
                "train_ratings": 24675013,
                "validation_ratings": 162541,
                "test_ratings": 162541,
                "total_users": 162541,
                "total_movies_in_ratings": 59047,
            },
            "catalog_size": 62423,
            "als_model": {
                "name": "ALS_R8_REG0.3_ITER10",
                "factors_dim": 8,
                "reg_param": 0.3,
                "max_iter": 10,
                "items_in_factors": 58932,
                "users_in_factors": 162541,
            },
            "kg_graph": {
                "backend": "InMemoryGraph",
                "node_types": ["Movie", "User", "Genre", "GenomeTag"],
                "edge_types": ["RATED", "IN_GENRE", "HAS_GENOME_TAG"],
                "paths": ["P1_GENRE", "P2_GENOME", "P3_COLLABORATIVE"],
            },
            "system_environment": {
                "python_version": sys.version.split()[0],
                "platform": platform.platform(),
                "architecture": platform.machine(),
                "fastapi_backend": "uvicorn",
                "sqlite_wal_mode": True,
            },
        }


# Thể hiện Singleton của ResearchMetricsRepository
_global_metrics_repo: Optional[ResearchMetricsRepository] = None


def get_research_metrics_repository(workspace_root: Optional[Path] = None) -> ResearchMetricsRepository:
    """Hàm lấy hoặc khởi tạo thể hiện Singleton của ResearchMetricsRepository."""
    global _global_metrics_repo
    if _global_metrics_repo is None:
        _global_metrics_repo = ResearchMetricsRepository(workspace_root)
    return _global_metrics_repo

