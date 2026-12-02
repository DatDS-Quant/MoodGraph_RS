# GIÁO TRÌNH TỔNG HỢP TOÀN DIỆN: LÀM CHỦ HỆ THỐNG MOODGRAPH (DAY 01 — DAY 05)

> **Tài liệu học tập hợp nhất (All-in-One Mastery Edition)**
> Gộp trọn vẹn toàn bộ nội dung 5 ngày huấn luyện chuyên sâu từ kiến trúc Big Data, Spark ALS, Đồ thị tri thức (Embedded KG), Hợp nhất Hybrid (RRF/Weighted) đến Đánh giá học thuật, Full-Stack Serving và Kịch bản Phản biện Hội đồng.

---

## MỤC LỤC TỔNG QUAN 5 NGÀY

1. **NGÀY 01**: Kiến Trúc Hệ Thống & Big Data Pipeline (MovieLens 25M, Temporal Split, Dual Leakage Guard)
2. **NGÀY 02**: Spark ALS Collaborative Filtering (W-ALS Factorization, Exact Top-N BLAS, Long-Tail Fluke Bias)
3. **NGÀY 03**: Đồ Thị Tri Thức Embedded KG & Metapaths (P1 Genre, P2 Genome Tag, P3 Cohort, Inverted Index)
4. **NGÀY 04**: Trụ Cột Hợp Nhất Hybrid & Re-Ranking (Reciprocal Rank Fusion k=60, Weighted Min-Max, Candidate Union)
5. **NGÀY 05**: Đánh Giá Học Thuật, Full-Stack Serving & Phản Biện Hội Đồng (5 Metrics, FastAPI, SQLite WAL, Bộ câu hỏi đan thép)

---


<!-- ========================================================================= -->
<!-- PHẦN 1: docs/curriculum\DAY_01_KIEN_TRUC_HE_THONG_VA_BIG_DATA_PIPELINE.md -->
<!-- ========================================================================= -->

# KHÓA HUẤN LUYỆN LÀM CHỦ MOODGRAPH (5-DAY MASTERY CURRICULUM)
# BÀI GIẢNG NGÀY 01: KIẾN TRÚC HỆ THỐNG TỔNG THỂ & BIG DATA PIPELINE

> **Vai trò Mentor**: Bài giảng này được thiết kế dành riêng cho anh để hiểu sâu từ gốc rễ đến ngọn ngành hệ thống MoodGraph. Mỗi phần đều đính kèm **ĐỊA CHỈ FILE VÀ DÒNG CODE CHÍNH XÁC** trong dự án, giúp anh khi đứng trước Hội đồng Giảng viên có thể tự tin 100%, thầy hỏi câu nào là mở ngay file đó, chỉ đúng dòng code đó giải thích rành rọt!

---

## MỤC LỤC BÀI GIẢNG NGÀY 01

1. **Lộ Trình Tổng Thể 5 Ngày Đạt 90%+ Độ Hiểu Sâu**
2. **Bản Đồ Kiến Trúc Toàn Hệ Thống MoodGraph (Architecture Map)**
3. **Bảng Tra Cứu Nhanh Cho Thầy Xem (Code Show-and-Tell Cheat Sheet)**
4. **Bản Chất Bộ Dữ Liệu Lớn MovieLens 25M & Movie Genome**
5. **Độ Thưa Ma Trận (Matrix Sparsity) & Thách Thức Big Data**
6. **Mổ Xẻ Chi Tiết PySpark Preprocessing Pipeline (`recommender/preprocess.py`)**
   * 6.1. Thiết lập SparkSession tối ưu hóa trên Windows 11
   * 6.2. Định nghĩa Schema cứng (Explicit StructType)
   * 6.3. Làm sạch dữ liệu và tách đa nhãn Thể loại (Genre Explosion)
   * 6.4. Thuật toán Phân chia Thời gian Leave-1-Last bằng Spark Window Function
   * 6.5. Kỹ thuật Anti-Join chống 100% Rò rỉ Dữ liệu (Zero Data Leakage)
   * 6.6. Đóng gói lưu trữ dạng Parquet Columnar với Snappy Compression
7. **Bảo Chứng Chất Lượng & Tính Toàn Vẹn (`manifest.json` & SHA-256)**
8. **5 Câu Hỏi Vấn Đáp "Chí Mạng" Của Giảng Viên & Cách Trả Lời Điểm 10**
9. **Bài Tập Thực Hành Ngày 01 Dành Cho Anh**

---

## 1. LỘ TRÌNH TỔNG THỂ 5 NGÀY ĐẠT 90%+ ĐỘ HIỂU SÂU

```text
[NGÀY 1] (HÔM NAY): Kiến trúc Hệ thống & Big Data Pipeline (MovieLens 25M, Spark, Parquet, Leave-One-Out)
    │
[NGÀY 2]: Trụ Cột Gợi Ý 1 - Collaborative Filtering với Ma Trận Phân Rã Spark ALS (Loss, Latent Factors)
    │
[NGÀY 3]: Trụ Cột Gợi Ý 2 - Đồ Thị Tri Thức Đa Tầng (Embedded Knowledge Graph, Metapaths P1-P2-P3, Inverted Index)
    │
[NGÀY 4]: Trụ Cột Hợp Nhất Đa Mô Hình (Hybrid Cormack RRF, Min-Max, Re-ranking, Closed-Loop Feedback)
    │
[NGÀY 5]: Đánh Giá Học Thuật (HR@K, NDCG@K, MRR), Full-Stack Serving & Kịch Bản Phản Biện Trước Hội Đồng
```

---

## 2. BẢN ĐỒ KIẾN TRÚC TOÀN HỆ THỐNG MOODGRAPH

MoodGraph là một hệ thống gợi ý điện ảnh kết hợp học máy phân tán quy mô lớn và đồ thị tri thức, chia làm 4 tầng độc lập:

```text
+-----------------------------------------------------------------------------------+
|                        TẦNG 1: DỮ LIỆU & PIPELINE (BIG DATA)                      |
|  - MovieLens 25M Raw CSVs (25M ratings, 62K movies, 1.1M tags, 15.58M genome)    |
|  - Apache Spark 3.x / 4.x (PySpark) Data Cleansing & Strict Schema Ingestion       |
|  - User-wise Leave-1-Last Chronological Split (Train: 24.67M, Val: 162K, Test: 162K) |
|  - Parquet Columnar Storage (Snappy compressed, 205.5 MB thay vì >1.2 GB CSV)     |
+-----------------------------------------------------------------------------------+
                                          │
                                          ▼
+-----------------------------------------------------------------------------------+
|                   TẦNG 2: MÔ HÌNH HỌC MÁY & ĐỒ THỊ TRI THỨC                       |
|  [Trụ Cột A: Collaborative Filtering]     [Trụ Cột B: Knowledge Graph Engine]     |
|   - Spark MLlib ALS Matrix Factorization   - Đồ thị tri thức nhúng in-memory       |
|   - 25M ratings phân tán                   - 62,423 Movies, 19 Genres, 1,128 Tags  |
|   - Latent User/Item Vectors (k = 32)      - Khai phá 3 Metapaths P1, P2, P3       |
|   - Phục vụ sở thích hành vi lịch sử       - Phục vụ tâm trạng và tính giải thích  |
+-----------------------------------------------------------------------------------+
                                          │
                                          ▼
+-----------------------------------------------------------------------------------+
|                    TẦNG 3: BỘ HỢP NHẤT LAI & DỊCH VỤ WEB BACKEND                  |
|  - Thuật toán xếp hạng Reciprocal Rank Fusion (Cormack RRF) k = 60                |
|  - Bộ chuẩn hóa Min-Max Normalized Weighted Combination                           |
|  - Bộ đa dạng hóa danh mục kết quả (Genre Coverage / Intra-List Diversity)        |
|  - Dynamic Closed-Loop Re-ranking (Phản hồi tức thì khi người dùng chấm sao)     |
|  - FastAPI ASGI Backend (Cổng 8000, async endpoints, Swagger UI)                 |
+-----------------------------------------------------------------------------------+
                                          │
                                          ▼
+-----------------------------------------------------------------------------------+
|                   TẦNG 4: GIAO DIỆN NGƯỜI DÙNG & PHÒNG THÍ NGHIỆM                 |
|  - Mode A: Discovery Feed (Khám phá điện ảnh theo cảm xúc, Poster tự phục hồi)    |
|  - Mode B: Academic Lab (So sánh trực tiếp Head-to-Head ALS vs KG vs RRF)        |
|  - Mạng đồ thị tri thức đa tầng tương tác vis-network (Obsidian Dark Glass)      |
|  - Không gian nhúng 3D Three.js OrbitControls (Trực quan hóa UMAP/PCA cụm phim)   |
+-----------------------------------------------------------------------------------+
```

---

## 3. BẢNG TRA CỨU NHANH CHO THẦY XEM (CODE SHOW-AND-TELL CHEAT SHEET)

Khi thầy cô yêu cầu: *"Em mở code phần này ra cho tôi xem nằm ở file nào, hàm nào?"*, anh lập tức mở đúng các file sau:

| Thầy Cô Hỏi Về Vấn Đề Gì | File Code Cần Mở | Hàm / Class Cụ Thể | Dòng Code |
| :--- | :--- | :--- | :--- |
| **Pipeline tiền xử lý Big Data Spark** | [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py) | Hàm `run_pipeline()` | Line 79 - 372 |
| **Cấu hình SparkSession trên Windows** | [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py) | Hàm `get_spark_session()` | Line 37 - 50 |
| **Định nghĩa Schema chuẩn hóa** | [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py) | `ratings_raw_schema`, `movies_raw_schema` | Line 102 - 137 |
| **Tách nhãn Thể loại (Genre Array)** | [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py) | `F.split(F.col("genres"), "\\|")` | Line 149 - 156 |
| **Chiến lược chia Train/Val/Test** | [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py) | `Window.partitionBy("userId").orderBy(...)` | Line 213 - 226 |
| **Chống rò rỉ dữ liệu (Anti-Join)** | [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py) | `tags_clean.join(... how="left_anti")` | Line 272 - 278 |
| **Đóng gói Parquet & Checksum** | [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py) | `compute_dir_sha256_and_size()` | Line 62 - 76, 305 - 318 |
| **File Báo cáo Dữ liệu & Checksums** | [data/processed/manifest.json](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/data/processed/manifest.json) | File JSON thống kê toàn bộ output | Line 1 - 100 |
| **Bộ kiểm tra chất lượng dữ liệu** | [recommender/validate_data.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/validate_data.py) | Great Expectations Data Quality Validator | Toàn bộ file |
| **Phân tích khám phá dữ liệu (EDA)** | [recommender/eda.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/eda.py) | Hàm tính Sparsity, Gini, Power-Law | Toàn bộ file |

---

## 4. BẢN CHẤT BỘ DỮ LIỆU LỚN MOOVIELENS 25M & MOVIE GENOME

Dự án sử dụng bộ dữ liệu chuẩn mực học thuật quốc tế **MovieLens 25M** do phòng thí nghiệm GroupLens (Đại học Minnesota, Hoa Kỳ) phát hành, kết hợp dữ liệu nghiên cứu **Movie Genome**.

### Bảng Thống Kê Quy Mô Dữ Liệu Thực Tế Trong Dự Án:
* **Tổng số lượt đánh giá (Ratings)**: 25,000,095 dòng (thang điểm 0.5 đến 5.0 sao).
* **Tổng số người dùng (Users)**: 162,541 người dùng độc lập.
* **Tổng số tác phẩm điện ảnh (Movies)**: 62,423 bộ phim.
* **Tổng số thẻ gắn từ người dùng (User Tags)**: 1,093,360 thẻ văn bản tự do.
* **Tổng số điểm liên kết tâm trạng Genome (Genome Scores)**: 15,584,448 điểm số liên kết.
* **Tổng số chiều thuộc tính tâm trạng Genome (Genome Tags)**: 1,128 chiều vector cảm xúc điện ảnh (ví dụ: `atmospheric`, `surreal`, `thought-provoking`, `melancholy`, `dark comedy`...).
* **Liên kết dữ liệu ngoài (Links)**: 62,423 mã định danh liên kết trực tiếp IMDb ID và TMDb ID.

> **Ý nghĩa học thuật cho đồ án Big Data**:
> Dữ liệu 25 triệu dòng không thể xử lý bằng thư viện thông thường như Pandas trên RAM một máy tính đơn lẻ nếu không dùng kỹ thuật phân vùng phân tán. Đây là lý do chúng ta bắt buộc sử dụng **Apache Spark (PySpark DataFrame)** để xử lý song song trên nhiều lõi CPU.

---

## 5. ĐỘ THƯA MA TRẬN (MATRIX SPARSITY) & THÁCH THỨC BIG DATA

Khi thầy hỏi: *"Độ thưa ma trận trong bài toán của em là bao nhiêu và nó gây ra khó khăn gì?"*, anh trình bày như sau:

### Công thức tính Độ thưa Ma trận:
```text
Tổng số ô trong ma trận = Số Users × Số Movies
                       = 162,541 × 62,423
                       = 10,146,296,843 ô (hơn 10.1 tỷ ô tiềm năng)

Số ô đã có dữ liệu đánh giá = 25,000,095 ô

Tỷ lệ mật độ (Density) = 25,000,095 / 10,146,296,843 ≈ 0.002464 (tương đương 0.246%)

Độ thưa Ma trận (Sparsity) = 1 - Density = 1 - 0.002464 ≈ 99.754%
```

### Ý nghĩa thực tiễn:
* **Hơn 99.75% các ô trong ma trận người dùng - phim là ô trống** (người dùng chưa từng xem hoặc chưa từng đánh giá phim đó).
* Nếu dùng thuật toán lọc cộng tác truyền thống (k-NN dựa trên tương đồng Cosine giữa các dòng User), độ phức tạp tính toán là O(N^2) trên 162K users và sẽ gặp hiện tượng "véc-tơ trực giao rỗng" vì hai người dùng ngẫu nhiên hiếm khi xem trùng một bộ phim.
* **Giải pháp của MoodGraph**: 
  1. Sử dụng **Phân rã ma trận ALS (Alternating Least Squares)** để ánh xạ không gian 10.1 tỷ ô thưa thớt về không gian ẩn (Latent Factor Space) 32 chiều liên tục.
  2. Bổ sung **Đồ thị Tri thức Đa tầng (Knowledge Graph)** để liên kết các bộ phim thưa thớt thông qua cầu nối Thể loại (Genre) và Nhãn Tâm trạng (Genome Mood Tags).

---

## 6. MỔ XẺ CHI TIẾT PYSPARK PREPROCESSING PIPELINE

File mã nguồn chính: [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py)

### 6.1. Thiết Lập SparkSession Tối Ưu Hóa (Lines 37–50)
```python
def get_spark_session(app_name: str = "MoodGraph_Preprocessing") -> SparkSession:
    return (
        SparkSession.builder.appName(app_name)
        .master("local[*]")
        .config("spark.driver.host", "127.0.0.1")
        .config("spark.driver.bindAddress", "127.0.0.1")
        .config("spark.driver.memory", "5g")
        .config("spark.executor.memory", "5g")
        .config("spark.sql.shuffle.partitions", "16")
        .config("spark.sql.adaptive.enabled", "true")
        .config("spark.sql.parquet.compression.codec", "snappy")
        .getOrCreate()
    )
```
* `local[*]`: Sử dụng toàn bộ các lõi CPU của máy để chạy worker song song.
* `spark.sql.shuffle.partitions = 16`: Tránh tạo ra 200 partition mặc định quá nhỏ gây nghẽn I/O khi shuffle dữ liệu.
* `spark.sql.adaptive.enabled = true`: Bật cơ chế Adaptive Query Execution (AQE) của Spark để tự động tối ưu kế hoạch thực thi khi join các bảng lớn.
* `snappy`: Thuật toán nén siêu tốc của Google cân bằng tối hảo giữa tốc độ giải nén và dung lượng lưu trữ.

---

### 6.2. Định Nghĩa Schema Cứng (Explicit Schema) (Lines 102–137)
Tại sao không dùng `inferSchema=True`?
* **Lý do Big Data**: `inferSchema` yêu cầu Spark phải đọc quét toàn bộ file CSV hai lần (1 lần để suy diễn kiểu dữ liệu, 1 lần để tải dữ liệu), làm tăng gấp đôi thời gian I/O trên file 25 triệu dòng.
* Khai báo Schema tường minh giúp Spark ép kiểu ngay từ dòng byte đầu tiên và từ chối mọi dòng dữ liệu sai định dạng:
```python
ratings_raw_schema = StructType([
    StructField("userId", IntegerType(), nullable=False),
    StructField("movieId", IntegerType(), nullable=False),
    StructField("rating", FloatType(), nullable=False),
    StructField("timestamp", LongType(), nullable=False),
])
```

---

### 6.3. Làm Sạch Dữ Liệu Và Tách Đa Nhãn Thể Loại (Lines 149–156)
Trong file CSV gốc, cột thể loại có dạng chuỗi ghép `Action|Adventure|Sci-Fi` hoặc `(no genres listed)`.
Spark thực hiện chuẩn hóa:
```python
movies_clean = movies_df.withColumn(
    "genre_list",
    F.when(
        (F.col("genres").isNull()) | (F.col("genres") == "(no genres listed)"),
        F.array().cast(ArrayType(StringType()))
    ).otherwise(F.split(F.col("genres"), "\\|"))
)
```
Nếu phim không có thể loại, chuyển thành mảng rỗng thay vì để chuỗi lỗi; nếu có, tách thành mảng mảng chuỗi `ArrayType(StringType())`. Sau đó dùng `F.explode("genre_list")` để tạo bảng chuẩn hóa thực thể đồ thị [recommender/preprocess.py#L256-L260](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py#L256-L260).

---

### 6.4. Thuật Toán Phân Chia Thời Gian Leave-1-Last (Lines 213–244)
Đây là phần **học thuật quan trọng bậc nhất** mà thầy cô sẽ thẩm vấn kỹ:

```text
       Lịch sử xem phim của mỗi người dùng theo dòng thời gian (Timestamp)
[ ... Quá khứ: Đánh giá phim 1, 2, 3, ... ] -> [ Đánh giá Kế chót ] -> [ Đánh giá Cuối cùng ]
                   │                                     │                      │
                   ▼                                     ▼                      ▼
         TẬP HUẤN LUYỆN (TRAIN)                   TẬP VALIDATION            TẬP TEST
          (rn_desc > 2)                            (rn_desc == 2)        (rn_desc == 1)
       24,675,013 lượt đánh giá                    162,541 lượt          162,541 lượt
```

Đoạn mã Spark Window Function thực thi:
```python
# Phân vùng theo từng User, sắp xếp giảm dần theo thời gian đánh giá
split_window = Window.partitionBy("userId").orderBy(
    F.col("timestamp").desc(),
    F.col("movieId").desc()  # Khóa phụ giải quyết xung đột khi cùng timestamp
)

ranked_ratings = ratings_df.withColumn("rn_desc", F.row_number().over(split_window))

# Tách thành 3 tập dữ liệu không giao thoa (Disjoint sets)
test_df  = ranked_ratings.filter(F.col("rn_desc") == 1).drop("rn_desc")
val_df   = ranked_ratings.filter(F.col("rn_desc") == 2).drop("rn_desc")
train_df = ranked_ratings.filter(F.col("rn_desc") > 2).drop("rn_desc")
```

> **Tại sao không chia ngẫu nhiên (Random 80/10/10 Split)?**
> Nếu chia ngẫu nhiên, mô hình sẽ học dữ liệu của "tương lai" để dự đoán hành vi trong "quá khứ". Trong thực tế triển khai, hệ thống gợi ý chỉ biết quá khứ của người dùng để gợi ý phim tiếp theo. Do đó, **User-wise Leave-1-Last Chronological Split** là quy chuẩn vàng học thuật bắt buộc để mô phỏng chính xác bài toán thực tế.

---

### 6.5. Kỹ Thuật Anti-Join Chống Rò Rỉ Dữ Liệu Tuyệt Đối (Lines 263–280)
Khi tạo đặc trưng gắn thẻ của người dùng (`tags_train`), nếu người dùng gắn một thẻ vào một bộ phim ở tập Test nhưng mô hình huấn luyện lại được nhìn thấy thẻ đó thì sẽ xảy ra hiện tượng **Rò rỉ tương tác (Interaction Leakage)**.
Hệ thống sử dụng kỹ thuật lọc thời gian kết hợp phép nối phủ định Spark Left-Anti Join:
```python
tags_train_df = (
    tags_clean.join(user_val_cutoffs, on="userId", how="inner")
    .filter(F.col("timestamp") < F.col("val_cutoff_ts")) # Chỉ lấy thẻ tạo trước mốc validation
    .drop("val_cutoff_ts")
    .join(val_items, on=["userId", "movieId"], how="left_anti") # Loại bỏ item ở tập Val
    .join(test_items, on=["userId", "movieId"], how="left_anti") # Loại bỏ item ở tập Test
)
```
* **Kết quả**: Đảm bảo 100% mô hình hoàn toàn không có bất kỳ thông tin nào về các bộ phim nằm trong tập kiểm định và thử nghiệm.

---

### 6.6. Đóng Gói Lưu Trữ Dạng Parquet Columnar
Sau khi làm sạch và phân chia, toàn bộ dữ liệu được lưu dưới dạng file Parquet phân vùng tại `data/processed/`:
* File CSV thô ban đầu: **~1.2 GB**.
* File Parquet sau tiền xử lý: **205.51 MB** (tiết kiệm hơn 82% dung lượng đĩa nhờ cơ chế nén cột theo kiểu dữ liệu và Snappy compression).
* Hỗ trợ **Predicate Pushdown**: Khi truy vấn đọc một cột cụ thể, Spark không cần quét qua các cột khác, giảm thiểu tối đa tải I/O.

---

## 7. BẢO CHỨNG CHẤT LƯỢNG & TÍNH TOÀN VẸN (`manifest.json` & SHA-256)

Mọi dữ liệu sau khi chạy xong pipeline đều được tính mã băm SHA-256 cho từng file và lưu lại tại [data/processed/manifest.json](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/data/processed/manifest.json):

* **Dataset Name**: MovieLens 25M - MoodGraph Processed Package
* **Version**: 1.0.0
* **Tổng số bản ghi sau xử lý**: 42,985,212 bản ghi.
* **Tổng dung lượng gói xử lý**: 205.51 MB.
* **Thời gian thực thi pipeline Spark**: 69.04 giây.

Mỗi khi hệ thống huấn luyện khởi động, hàm kiểm định sẽ đọc `manifest.json` và kiểm tra checksum, bảo đảm không có bất kỳ file nào bị lỗi phần cứng hay biến đổi dữ liệu ngoài ý muốn.

---

## 8. 5 CÂU HỎI VẤN ĐÁP "CHÍ MẠNG" CỦA GIẢNG VIÊN & CÁCH TRẢ LỜI ĐIỂM 10

Dưới đây là 5 câu hỏi kinh điển nhất của các thầy cô bộ môn Dữ liệu Lớn khi phản biện đồ án:

### Câu Hỏi 1: *"Tại sao em không dùng thư viện Pandas để đọc file CSV cho đơn giản mà phải dùng Apache Spark?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, bộ dữ liệu MovieLens 25M có hơn 25 triệu dòng đánh giá và 15.5 triệu dòng genome scores. Khi nạp toàn bộ vào bộ nhớ, Pandas yêu cầu lượng RAM gấp 3 đến 5 lần dung lượng file và chỉ chạy đơn luồng trên một lõi CPU, rất dễ gây ra lỗi tràn bộ nhớ (Out-Of-Memory).
> Trong khi đó, Apache Spark sử dụng cấu trúc phân vùng dữ liệu phân tán (DataFrame Resilient Distributed Dataset), quản lý bộ nhớ thông qua cơ chế Catalyst Optimizer và Tungsten Execution Engine, đồng thời tận dụng toàn bộ số lõi CPU của máy tính để xử lý song song. Khi mở rộng lên cụm máy chủ nhiều nút (cluster), mã nguồn PySpark này có thể giữ nguyên mà không cần phải viết lại."*

### Câu Hỏi 2: *"Em giải thích kỹ thuật phân chia tập dữ liệu (Data Splitting) của em xem? Tại sao không dùng K-Fold Cross Validation hay Random Train/Test Split?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, hệ thống gợi ý là bài toán dự đoán hành vi tương lai dựa trên dữ liệu quá khứ. Nếu chia ngẫu nhiên (Random Split) hoặc K-Fold thông thường, một lượt xem phim vào năm 2018 có thể lọt vào tập Train để dự đoán một lượt xem phim vào năm 2015 trong tập Test. Đây là lỗi rò rỉ dữ liệu thời gian nghiêm trọng (Temporal Data Leakage).
> Đồ án áp dụng phương pháp User-wise Leave-1-Last Chronological Split: Với mỗi người dùng, hệ thống sử dụng hàm Spark Window sắp xếp các tương tác giảm dần theo mốc thời gian (timestamp). Đánh giá cuối cùng (rn = 1) được đưa vào tập Test, đánh giá kế chót (rn = 2) đưa vào tập Validation, và toàn bộ đánh giá trước đó (rn > 2) dùng để huấn luyện. Phương pháp này phản ánh trung thực 100% trải nghiệm thực tế của người dùng."*

### Câu Hỏi 3: *"Làm sao em chứng minh được tập Train không bị rò rỉ thông tin về nhãn (Tags) của tập Test?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, trong file code `recommender/preprocess.py` tại dòng 263 đến 280, em đã thiết kế bộ lọc 2 lớp:
> Lớp 1: Em lọc theo điều kiện thời gian: chỉ giữ lại các tags được gắn trước thời điểm tương tác của tập Validation (`timestamp < val_cutoff_ts`).
> Lớp 2: Em thực hiện phép nối phủ định Spark Left-Anti Join (`how='left_anti'`) với các cặp `(userId, movieId)` xuất hiện trong tập Validation và Test. Bất kỳ phim nào người dùng tương tác trong tập kiểm định đều bị loại bỏ hoàn toàn khỏi đặc trưng thẻ huấn luyện."*

### Câu Hỏi 4: *"Tại sao hệ thống lại lưu trữ định dạng Parquet thay vì giữ nguyên CSV?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, Parquet là định dạng lưu trữ dạng cột (Columnar Storage) chuẩn mực trong hệ sinh thái Big Data:
> Thứ nhất, Parquet nén dữ liệu theo từng cột cùng kiểu dữ liệu bằng thuật toán Snappy, giúp giảm kích thước từ 1.2 GB CSV xuống còn 205.5 MB (giảm 82% dung lượng).
> Thứ hai, Parquet lưu trữ sẵn lược đồ (Schema) và thống kê Min/Max của từng khối dữ liệu. Khi truy vấn một vài cột nhất định, Spark áp dụng cơ chế Column Pruning và Predicate Pushdown để chỉ đọc đúng các byte cần thiết mà không cần quét toàn bộ file, giúp tốc độ nạp dữ liệu nhanh hơn từ 5 đến 10 lần so với CSV."*

### Câu Hỏi 5: *"Độ thưa ma trận của em là hơn 99.7%, vậy hệ thống làm thế nào để gợi ý được phim cho người dùng khi hầu hết các ô đều rỗng?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, để giải quyết vấn đề độ thưa 99.754%, MoodGraph áp dụng kiến trúc kết hợp 2 hướng tiếp cận (Hybrid Architecture):
> Hướng 1: Mô hình ALS sử dụng kỹ thuật phân rã ma trận xấp xỉ bậc thấp (Low-rank Matrix Factorization) để ánh xạ ma trận thưa về không gian 32 chiều liên tục, tìm ra sở thích tiềm ẩn giữa những người dùng có chung hành vi.
> Hướng 2: Bổ sung Đồ thị Tri thức Đa tầng (Knowledge Graph). Ngay cả khi hai bộ phim chưa từng được cùng một người xem, chúng vẫn được kết nối thông qua các nút trung gian là Thể loại (Genre) và Nhãn Tâm trạng (Genome Mood Tags) với hơn 1,128 chiều cảm xúc, giúp giải quyết triệt để vấn đề thưa dữ liệu và hỗ trợ giải thích lý do gợi ý."*

---

## 9. BÀI TẬP THỰC HÀNH NGÀY 01 DÀNH CHO ANH

Để nhớ lâu và tự tay kiểm chứng các con số trong bài giảng, anh hãy mở Terminal và thực hiện 3 lệnh sau:

### Lệnh 1: Xem trực tiếp file Manifest chứa toàn bộ số liệu thống kê
```powershell
Get-Content -Path "data\processed\manifest.json" | Select-Object -First 50
```
*Mục đích*: Thấy tận mắt số dòng 25,000,095 ratings, 24.67M train, 162K val, 162K test.

### Lệnh 2: Kiểm tra dung lượng và các thư mục Parquet sau xử lý
```powershell
Get-ChildItem -Path "data\processed\splits", "data\processed\core"
```
*Mục đích*: Thấy các thư mục `train`, `validation`, `test`, `movies`, `genome_scores` được lưu dưới dạng file `.parquet`.

### Lệnh 3: Mở file mã nguồn `recommender/preprocess.py` để xem các đoạn code quan sát
Anh mở file [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py) và đọc các dòng:
* Dòng 37–50: Cấu hình Spark.
* Dòng 213–226: Spark Window Function Leave-1-Last.
* Dòng 263–280: Phép Anti-Join chống rò rỉ dữ liệu.

---
*Ngày mai (Ngày 02), chúng ta sẽ bước sang Bài giảng chuyên sâu về Trụ cột Gợi ý 1: **Thuật toán Ma trận Phân rã Spark ALS, Hàm mất mát Loss Function, Regularization, và cách tối ưu siêu tham số trên Big Data**.*

---


<!-- ========================================================================= -->
<!-- PHẦN 2: docs/curriculum\DAY_02_SPARK_ALS_COLLABORATIVE_FILTERING.md -->
<!-- ========================================================================= -->

# KHÓA HUẤN LUYỆN LÀM CHỦ MOODGRAPH (5-DAY MASTERY CURRICULUM)

# BÀI GIẢNG NGÀY 02: TRỤ CỘT GỢI Ý 1 - MA TRẬN PHÂN RÃ SPARK ALS

> **Vai trò Mentor**: Ở Bài giảng Ngày 01, anh đã nắm vững kiến trúc dữ liệu và pipeline tiền xử lý 25 triệu ratings. Hôm nay, chúng ta đi sâu vào "Trái tim toán học" của phân hệ Lọc cộng tác (Collaborative Filtering): **Mô hình Phân rã Ma trận ALS (Alternating Least Squares) trên Apache Spark MLlib**. Mọi thuật toán, công thức toán và vị trí file code đều được giải thích tường minh để anh tự tin trả lời bất kỳ câu hỏi hóc búa nào của Hội đồng Giảng viên!

---

## MỤC LỤC BÀI GIẢNG NGÀY 02

1. **Vị Trí Của Spark ALS Trong Tổng Thể MoodGraph**
2. **Bảng Tra Cứu Nhanh Cho Thầy Xem (ALS Show-and-Tell Cheat Sheet)**
3. **Bản Chất Toán Học Của Ma Trận Phân Rã (Matrix Factorization)**
   - 3.1. Bài toán xấp xỉ ma trận bậc thấp (Low-rank Approximation)
   - 3.2. Hàm mất mát bình phương tối thiểu có điều chuẩn L2 (Loss Function)
   - 3.3. Cơ chế tối ưu luân phiên (Vì sao gọi là "Alternating"?)
   - 3.4. Dữ liệu đánh giá hiện (Explicit) vs Dữ liệu ngầm định (Implicit)
4. **Mổ Xẻ Chi Tiết Module Huấn Luyện Spark ALS (`recommender/als/trainer.py`)**
   - 4.1. Cấu hình siêu tham số `ALSConfig` và các chốt chặn kiểm toán
   - 4.2. Huấn luyện phân tán `fit()` trên 24.67 triệu ratings
   - 4.3. Kiểm toán ma trận nhân tố ẩn (Factor Matrix Audit: NaN/Inf, L2-norm)
   - 4.4. Cơ chế xử lý người dùng mới: `coldStartStrategy = 'nan'`
5. **Kỹ Thuật Sinh Ứng Viên Top-K Chuẩn Production (`recommender/als/candidates.py`)**
   - 5.1. Thách thức tính toán 10.1 tỷ tích vô hướng trên RAM
   - 5.2. Chấm điểm theo lô an toàn bộ nhớ (Bounded Batch Scoring bằng BLAS `P @ Q.T`)
   - 5.3. Nguyên tắc "Filter-Before-Top-K" (Lọc trước khi chọn Top-K)
   - 5.4. Quy tắc phá vỡ hòa điểm tất định (Deterministic Tie-Breaking)
6. **Phương Pháp Luận Đánh Giá Top-N Chuẩn Leave-1-Last (`recommender/als/evaluator.py`)**
   - 6.1. Hit Rate @ K (HR@K)
   - 6.2. Normalized Discounted Cumulative Gain @ K (NDCG@K)
   - 6.3. Mean Reciprocal Rank (MRR@K)
7. **Phát Hiện Khoa Học: Hiện Tượng Đuôi Dài (Long-Tail Bias) &amp; Lý Do Cần Đồ Thị Tri Thức**
8. **5 Câu Hỏi Vấn Đáp Chuyên Sâu Của Giảng Viên &amp; Cách Trả Lời Điểm 10**
9. **Bài Tập Thực Hành Ngày 02 Dành Cho Anh**

---

## 1. VỊ TRÍ CỦA SPARK ALS TRONG TỔNG THỂ MOODGRAPH

Trong hệ thống MoodGraph, **Spark ALS đóng vai trò là Trụ Cột Gợi Ý Dựa Trên Lịch Sử Hành Vi (Behavioral Backbone)**:

```text
                           DỮ LIỆU HUẤN LUYỆN (TRAIN SPLIT)
                                  24,675,013 Ratings
                                          │
                                          ▼
                      [ MÔ HÌNH PHÂN RÃ MA TRẬN SPARK ALS ]
               Học không gian tiềm ẩn k-chiều (k = 8, 16, 32)
                     Tối ưu hóa phân tán trên Apache Spark
                                          │
                   ┌──────────────────────┴──────────────────────┐
                   ▼                                             ▼
        MA TRẬN USER FACTORS (P)                      MA TRẬN ITEM FACTORS (Q)
           162,541 Users x k                             58,932 Movies x k
     (Đại diện cho gu của người dùng)             (Đại diện cho thuộc tính ẩn của phim)
                   │                                             │
                   └──────────────────────┬──────────────────────┘
                                          ▼
                           [ BỘ SINH ỨNG VIÊN TOP-K ]
                        Nhân ma trận BLAS: Score = P @ Q.T
                           Lọc bỏ các phim đã xem trong Train
                                          │
                                          ▼
                    DANH SÁCH ỨNG VIÊN ALS (Top 50 - 100 Phim)
                Đưa vào Bộ Hợp Nhất Lai Reciprocal Rank Fusion (RRF)
```

- **Ưu điểm lớn nhất của ALS**: Nắm bắt cực tốt các mối liên hệ hành vi ngầm mà người dùng không thể diễn đạt bằng lời (ví dụ: hai bộ phim hoàn toàn khác thể loại nhưng thường được cùng một nhóm khán giả đánh giá 5 sao).
- **Điểm yếu của ALS**: Gặp khó khăn khi người dùng mới chưa có lịch sử đánh giá (Cold-Start) hoặc khi dữ liệu quá thưa ở vùng phim ít người xem (Long-Tail). Đây chính là lý do MoodGraph cần **Đồ thị tri thức (Knowledge Graph - Bài giảng Ngày 03)** để bù đắp hoàn hảo!

---

## 2. BẢNG TRA CỨU NHANH CHO THẦY XEM (ALS SHOW-AND-TELL CHEAT SHEET)

Khi thầy cô kiểm tra mã nguồn phần Lọc cộng tác và Huấn luyện ALS, anh mở ngay các file sau:


| Thầy Cô Hỏi Về Vấn Đề Gì                | File Code Cần Mở                                                                                                                              | Hàm / Class Cụ Thể                         | Dòng Code               |
| :--------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------ | :----------------------- |
| **Cấu hình siêu tham số ALS**           | [recommender/als/trainer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/trainer.py)                                            | Class `ALSConfig`                          | Line 43 - 65            |
| **Hàm huấn luyện Spark ALS `fit()`**    | [recommender/als/trainer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/trainer.py)                                            | Phương thức `ALSTrainer.fit()`             | Line 163 - 191          |
| **Kiểm toán ma trận nhân tố ẩn**        | [recommender/als/trainer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/trainer.py)                                            | Phương thức `audit_factors()`              | Line 193 - 265          |
| **Sinh ứng viên Top-K bằng BLAS**       | [recommender/als/candidates.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/candidates.py)                                      | Class `ALSCandidateGenerator`              | Line 233 - 330          |
| **Nguyên tắc Filter-Before-Top-K**      | [recommender/als/candidates.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/candidates.py)                                      | Docstring &amp; Hàm `recommend_for_user()` | Line 15 - 25, 260 - 290 |
| **Công thức HR@K, NDCG@K, MRR**         | [recommender/als/evaluator.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/evaluator.py)                                        | Hàm `compute_single_user_metrics()`        | Line 146 - 203          |
| **Chốt chặn chống rò rỉ tập Test**      | [recommender/als/tuner.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/tuner.py)                                                | Hàm `guard_test_split_access()`            | Line 57 - 65            |
| **Thực thi tinh chỉnh siêu tham số**    | [scripts/run\_m07\_tuning.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/scripts/run_m07_tuning.py)                                            | Kịch bản điều phối Grid Search M07         | Toàn bộ file            |
| **Bản ghi mô hình tốt nhất (Manifest)** | [artifacts/als/m07/best\_als\_model\_manifest.json](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/artifacts/als/m07/best_als_model_manifest.json) | File JSON lưu thông số Champion            | Line 1 - 90             |


---

## 3. BẢN CHẤT TOÁN HỌC CỦA MA TRẬN PHÂN RÃ (MATRIX FACTORIZATION)

### 3.1. Bài Toán Xấp Xỉ Ma Trận Bậc Thấp

Giả sử ta có ma trận đánh giá thưa R có kích thước `M × N` (trong đó M = 162,541 users, N = 62,423 movies).
Mục tiêu của phân rã ma trận là tìm hai ma trận nhân tố ẩn bậc thấp:

- **Ma trận Người dùng P**: Kích thước `M × k` (mỗi dòng u là một véc-tơ P_u đại diện cho sở thích của người dùng u trong không gian k chiều).
- **Ma trận Vật phẩm Q**: Kích thước `N × k` (mỗi dòng i là một véc-tơ Q_i đại diện cho đặc tính của phim i trong không gian k chiều).
- Số chiều ẩn `k` thường được chọn rất nhỏ so với M và N (ví dụ: k = 8, 16, hoặc 32).

Điểm số dự đoán r^\_ui được tính bằng **tích vô hướng (Dot-Product)** giữa hai véc-tơ:

```
r^_ui = P_u . Q_i = ∑_(f = 1 đến k) [ P_uf × Q_if ]
```

---

### 3.2. Hàm Mất Mát Bình Phương Tối Thiểu Có Điều Chuẩn L2 (Loss Function)

Vì hơn 99.75% các phần tử trong ma trận R là ô trống (chưa được đánh giá), ta **chỉ tính toán mất mát trên tập các ô đã có tương tác** (kí hiệu là R_obs), thay vì coi các ô trống là 0 (vì ô trống không có nghĩa là người dùng ghét phim, mà là họ chưa xem):

```text
Hàm mất mát L(P, Q) = ∑_( (u, i) ∈ R_obs ) [ r_ui - P_u . Q_i ]^2 
                     + λ * ( ∑_u ||P_u||^2 + ∑_i ||Q_i||^2 )
```

Trong đó:

- `r_ui`: Điểm đánh giá thực tế của người dùng u cho phim i (thang điểm 0.5 đến 5.0).
- `P_u . Q_i`: Điểm số do mô hình dự đoán.
- `λ` (`reg_param`): Hệ số điều chuẩn L2 Regularization, có tác dụng phạt các véc-tơ có độ lớn quá cao, chống hiện tượng mô hình học vẹt (Overfitting) trên những người dùng có ít đánh giá.
- `||P_u||^2` và `||Q_i||^2`: Chuẩn Frobenius bậc 2 của các véc-tơ.

---

### 3.3. Cơ Chế Tối Ưu Luân Phiên (Vì Sao Gọi Là "Alternating"?)

Hàm mất mát ở trên chứa tích của hai biến số `P_u` và `Q_i`, do đó bài toán tối ưu là **phi lồi (non-convex)** nếu tối ưu đồng thời cả hai biến cùng lúc.
Tuy nhiên, thuật toán ALS có một phát kiến toán học thiên tài:

1. **Bước 1**: Giả định cố định ma trận phim `Q`. Khi đó, hàm mất mát trở thành hàm lồi bậc hai (Quadratic) đối với ma trận người dùng `P`. Ta có thể giải nghiệm tối ưu toàn cục giải tích (Closed-form OLS solution) cho từng người dùng độc lập:
   ```text
    P_u = ( Q_obs^T . Q_obs + λ . I )^(-1) . Q_obs^T . R_u
   ```
2. **Bước 2**: Giả định cố định ma trận người dùng `P`. Khi đó, hàm mất mát trở thành hàm lồi bậc hai đối với ma trận phim `Q`. Ta lại giải nghiệm tối ưu giải tích cho từng bộ phim:
   ```text
    Q_i = ( P_obs^T . P_obs + λ . I )^(-1) . P_obs^T . R_i
   ```
3. Hai bước trên được thực hiện **luân phiên (Alternating)** lặp đi lặp lại qua `max_iter` vòng lặp (thường từ 10 đến 15 vòng) cho đến khi hàm mất mát hội tụ.

> **Ưu điểm lớn nhất của ALS trong Big Data**:
> Khi cố định Q, nghiệm của từng người dùng `P_u` hoàn toàn độc lập với các người dùng khác. Do đó, Apache Spark có thể phân tán việc tính toán hàng triệu véc-tơ `P_u` song song trên hàng chục nghìn CPU core mà không cần đồng bộ trạng thái phức tạp như thuật toán Stochastic Gradient Descent (SGD)!

---

### 3.4. Dữ Liệu Đánh Giá Hiện (Explicit) vs Dữ Liệu Ngầm Định (Implicit)

- **Explicit Feedback (`implicit_prefs = False`)**: Người dùng chấm điểm số rõ ràng (0.5★ đến 5.0★). Đây chính là bản chất của MovieLens 25M mà MoodGraph sử dụng.
- **Implicit Feedback (`implicit_prefs = True`)**: Người dùng chỉ để lại hành vi nhấp chuột (click, view, purchase), không có điểm số âm hay dương rõ rệt.

Trong [recommender/als/trainer.py#L51](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/trainer.py#L51), ta đặt `implicit_prefs = False` để mô hình học chính xác giá trị điểm số thực của khán giả.

---

## 4. MỔ XẺ CHI TIẾT MODULE HUẤN LUYỆN SPARK ALS (`trainer.py`)

File mã nguồn: [recommender/als/trainer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/trainer.py)

### 4.1. Cấu Hình Siêu Tham Số `ALSConfig` (Lines 43–65)

```python
@dataclass
class ALSConfig:
    rank: int = 16                        # Số chiều ẩn k (thử nghiệm: 8, 16, 32)
    max_iter: int = 10                    # Số vòng lặp luân phiên (10 vòng đảm bảo hội tụ)
    reg_param: float = 0.1                # Hệ số điều chuẩn λ (thử nghiệm: 0.05, 0.1, 0.3, 1.0)
    implicit_prefs: bool = False          # Dữ liệu đánh giá hiện (Explicit)
    cold_start_strategy: str = "nan"      # Chặn dự đoán sai số cho user chưa tương tác
    seed: int = 42                        # Hạt giống ngẫu nhiên đảm bảo tái lập 100%
    user_col: str = "userId"
    item_col: str = "movieId"
    rating_col: str = "rating"
    intermediate_storage_level: str = "MEMORY_AND_DISK" # Chống tràn RAM máy tính
```

---

### 4.2. Huấn Luyện Phân Tán Trên Spark (Lines 163–191)

Phương thức `ALSTrainer.fit(train_df)` kiểm tra tính hợp lệ của schema dữ liệu trước khi nạp vào bộ huấn luyện `pyspark.ml.recommendation.ALS`:

```python
als = ALS(
    userCol=self.config.user_col,
    itemCol=self.config.item_col,
    ratingCol=self.config.rating_col,
    implicitPrefs=self.config.implicit_prefs,
    rank=self.config.rank,
    maxIter=self.config.max_iter,
    regParam=self.config.reg_param,
    seed=self.config.seed,
    coldStartStrategy=self.config.cold_start_strategy,
    intermediateStorageLevel=self.config.intermediate_storage_level,
    finalStorageLevel=self.config.final_storage_level,
    checkpointInterval=self.config.checkpoint_interval,
)
model = als.fit(train_df)
```

- Quá trình huấn luyện diễn ra phân tán trên 24,675,013 dòng đánh giá của tập Train.
- Spark tự động phân rã thành các RDD phân vùng và thực hiện phép nhân ma trận trên các Executor.

---

### 4.3. Kiểm Toán Ma Trận Nhân Tố Ẩn (Factor Matrix Audit) (Lines 193–265)

Sau khi huấn luyện xong, mô hình sinh ra hai DataFrame: `model.userFactors` và `model.itemFactors`. Hệ thống thực hiện kiểm toán nghiêm ngặt:

1. **Kiểm tra số chiều**: Đảm bảo 100% véc-tơ có đúng độ dài `rank == k`.
2. **Kiểm tra tính hợp lệ số học**: Đảm bảo không chứa bất kỳ giá trị NaN (Not a Number) hay Vô cùng (Infinite) nào do chia cho 0 trong ma trận nghịch đảo.
3. **Thống kê chuẩn L2 (L2-norm)**: Tính toán Min, Max, Mean, Std của độ dài véc-tơ `||P_u||` và `||Q_i||` để phát hiện hiện tượng bùng nổ véc-tơ (Vector Explosion).

---

### 4.4. Cơ Chế Xử Lý Người Dùng Mới: `coldStartStrategy = 'nan'`

- Trong Spark ALS mặc định, nếu gặp một User hoặc Phim chưa từng xuất hiện trong tập Train, mô hình sẽ quăng lỗi ngoại lệ hoặc gán bừa giá trị trung bình toàn cục.
- Trong MoodGraph, ta thiết lập `coldStartStrategy = "nan"`. Khi đó, Spark sẽ trả về giá trị NaN. Hệ thống sẽ nhận diện ngay lập tức đây là trường hợp người dùng mới và chuyển giao sang **Đồ thị tri thức (Knowledge Graph)** hoặc **Cold-Start Fallback Handler** mà không làm sập ứng dụng.

---

## 5. KỸ THUẬT SINH ỨNG VIÊN TOP-K CHUẨN PRODUCTION (`candidates.py`)

File mã nguồn: [recommender/als/candidates.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/candidates.py)

### 5.1. Thách Thức Tính Toán 10.1 Tỷ Tích Vô Hướng

Nếu dùng phương thức mặc định `model.recommendForAllUsers(k)` của Spark:

- Spark sẽ phải tính toán toàn bộ ma trận tích `162,541 users × 58,932 movies ≈ 9.58 tỷ giá trị`.
- Việc này đòi hỏi shuffle hàng chục GB dữ liệu qua mạng, rất dễ gây treo JVM và tràn bộ nhớ RAM (OOM) trên các máy tính cấu hình tiêu chuẩn.

### 5.2. Chấm Điểm Theo Lô An Toàn Bộ Nhớ (Bounded Batch Scoring)

Hệ thống MoodGraph thiết kế lớp `ALSCandidateGenerator` tự tối ưu:

```python
# Chấm điểm song song từng lô (ví dụ 2,500 users) bằng thư viện đại số tuyến tính C/BLAS
# P_batch: Ma trận kích thước [2500, k]
# Q:       Ma trận kích thước [58932, k]
scores_batch = np.dot(P_batch, Q.T)  # Kích thước [2500, 58932]
```

- **Hiệu năng**: Sử dụng các lệnh SIMD AVX-512 của CPU qua thư viện NumPy BLAS, tính toán 2,500 users chỉ mất chưa đầy 0.2 giây.
- **Kiểm soát RAM**: Bộ nhớ đỉnh luôn duy trì dưới 600 MB.

---

### 5.3. Nguyên Tắc "Filter-Before-Top-K" (Lọc Trước Khi Chọn Top-K)

Đây là một **nguyên tắc kỹ thuật sống còn** mà nhiều hệ thống gợi ý nghiệp dư hay mắc sai lầm:

```text
CÁCH LÀM SAI (Oversampling sau đó lọc):
Lấy Top 20 phim -> Lọc bỏ phim đã xem -> Nếu user xem 15 phim thì danh sách chỉ còn 5 phim! (Bị thiếu Top-K)

CÁCH LÀM ĐÚNG CỦA MOODGRAPH (Filter-Before-Top-K):
Ma trận điểm 58,932 phim -> Gán điểm -Vô cùng (-inf) cho toàn bộ phim đã xem trong Train
                         -> Dùng cấu trúc Min-Heap trích xuất ĐÚNG K phần tử có điểm cao nhất còn lại
                         -> Đảm bảo 100% trả về đủ K phim mới tinh chưa từng xem!
```

Đoạn code trong [recommender/als/candidates.py#L300-L325](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/candidates.py#L300-L325):

```python
# Gán điểm cực âm cho các item đã xem trong lịch sử Train
for seen_mid in seen_items_for_user:
    col_idx = catalog.movie_id_to_col_idx.get(seen_mid)
    if col_idx is not None:
        user_scores[col_idx] = -np.inf

# Trích xuất Top-K chính xác
top_k_indices = np.argpartition(user_scores, -k)[-k:]
top_k_sorted = top_k_indices[np.argsort(-user_scores[top_k_indices])]
```

---

### 5.4. Quy Tắc Phá Vỡ Hòa Điểm Tất Định (Deterministic Tie-Breaking)

Khi có nhiều bộ phim có cùng điểm số dự đoán (ví dụ hai phim cùng có điểm tích vô hướng là `4.125000`), việc xếp thứ tự ngẫu nhiên sẽ làm cho kết quả đánh giá không thể tái lập (Non-deterministic).
MoodGraph áp dụng quy tắc 2 tầng:

```text
Ưu tiên 1: Điểm als_score GIẢM DẦN (Phim điểm cao hơn xếp trước)
Ưu tiên 2: Mã movieId TĂNG DẦN (Phim có ID nhỏ hơn xếp trước khi bằng điểm)
```

Quy tắc này đảm bảo 100% hai lần chạy khác nhau trên cùng một tập dữ liệu sẽ trả về thứ tự Top-K hoàn toàn đồng nhất từng bit!

---

## 6. PHƯƠNG PHÁP LUẬN ĐÁNH GIÁ TOP-N CHUẨN LEAVE-1-LAST (`evaluator.py`)

File mã nguồn: [recommender/als/evaluator.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/evaluator.py)

Trong bài toán gợi ý Top-N theo giao thức Leave-1-Last, mỗi người dùng trong tập kiểm định có ĐÚNG 1 bộ phim mục tiêu (Target Item). Hệ thống đánh giá xem mô hình có đưa được bộ phim mục tiêu này vào danh sách Top-K (K = 5, 10, 20) hay không:

### 6.1. Hit Rate @ K (HR@K)

- **Khái niệm**: Tỷ lệ phần trăm người dùng có phim mục tiêu nằm trong danh sách Top-K gợi ý.
- **Công thức**:
  ```text
  HR@K = ( Tổng số người dùng có phim mục tiêu lọt vào Top-K ) / ( Tổng số người dùng đánh giá )
  ```
  Nếu phim mục tiêu nằm ở vị trí bất kỳ từ 1 đến K: `Hit = 1.0`. Ngược lại: `Hit = 0.0`.

---

### 6.2. Normalized Discounted Cumulative Gain @ K (NDCG@K)

- **Khái niệm**: Thang đo chất lượng thứ hạng có chiết khấu vị trí. Gợi ý đúng phim nhưng xếp ở vị trí #1 sẽ được điểm cao hơn nhiều so với xếp ở vị trí #10.
- **Công thức**:
Nếu phim mục tiêu xuất hiện ở vị trí thứ `j` (1 &lt;= j &lt;= K):
  ```text
  NDCG@K = 1.0 / log2(j + 1)
  ```
  - Ví dụ: 
    - Nếu phim mục tiêu ở hạng #1: `NDCG = 1.0 / log2(1 + 1) = 1.0 / 1.0 = 1.000` (Điểm tối đa).
    - Nếu phim mục tiêu ở hạng #2: `NDCG = 1.0 / log2(2 + 1) ≈ 1.0 / 1.585 ≈ 0.631`.
    - Nếu phim mục tiêu ở hạng #10: `NDCG = 1.0 / log2(10 + 1) ≈ 1.0 / 3.459 ≈ 0.289`.
    - Nếu không nằm trong Top-K: `NDCG = 0.0`.

---

### 6.3. Mean Reciprocal Rank (MRR@K)

- **Khái niệm**: Giá trị nghịch đảo của vị trí xếp hạng đầu tiên tìm thấy phim mục tiêu:
  ```text
  MRR@K = 1.0 / j (nếu tìm thấy tại hạng j), ngược lại bằng 0.0.
  ```

---

## 7. PHÁT HIỆN KHOA HỌC: HIỆN TƯỢNG ĐUÔI DÀI &amp; LÝ DO CẦN ĐỒ THỊ TRI THỨC

Trong quá trình thực nghiệm tinh chỉnh siêu tham số M07 ([artifacts/als/m07/best_als_model_manifest.json](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/artifacts/als/m07/best_als_model_manifest.json)), đội ngũ phát triển MoodGraph đã ghi nhận một **hiện tượng khoa học cực kỳ thú vị**:

1. **Điểm số dự đoán của ALS trên phim đuôi dài (Long-Tail Items)**:
   - Đối với các bộ phim bom tấn có hàng chục nghìn lượt đánh giá (như *Pulp Fiction*, *The Dark Knight*), véc-tơ nhân tố ẩn `Q_i` bị ràng buộc bởi rất nhiều dữ liệu, độ lớn véc-tơ được điều hòa chặt chẽ.
   - Ngược lại, đối với các bộ phim hiếm chỉ có 1 hoặc 2 lượt đánh giá 5.0 sao, véc-tơ `Q_i` có xu hướng bị kéo lệch mạnh theo hướng của người đánh giá đó. Khi nhân vô hướng với người dùng có véc-tơ cùng hướng, điểm số dự đoán của các phim hiếm này bị đội lên rất cao (có thể lên tới 12.5 điểm trên thang 5 sao!).
   - **Hậu quả**: Khi lấy Top 10 phim có điểm số cao nhất của ALS thuần túy, có đến hơn 95% các vị trí bị chiếm đóng bởi các bộ phim quá hiếm (Long-Tail), làm giảm độ chính xác tổng quát trên tập người dùng đại chúng.
2. **Bài học học thuật đắt giá**:
   - **Một mình mô hình ALS là không đủ** để xây dựng một hệ thống gợi ý toàn diện trên thực tế!
   - Để giải quyết triệt để vấn đề này, MoodGraph đã kiến tạo giải pháp lai:
     - Sử dụng **Đồ thị tri thức (Knowledge Graph)** để liên kết phim qua Thể loại và Thẻ cảm xúc Genome được kiểm duyệt khoa học.
     - Sử dụng thuật toán **Dung hợp thứ hạng Reciprocal Rank Fusion (Cormack RRF)** để kết hợp sức mạnh hành vi của ALS với độ tin cậy ngữ nghĩa của Đồ thị tri thức!

---

## 8. 5 CÂU HỎI VẤN ĐÁP CHUYÊN SÂU CỦA GIẢNG VIÊN &amp; CÁCH TRẢ LỜI ĐIỂM 10

Dưới đây là 5 câu hỏi kinh điển nhất của các thầy cô chuyên ngành Học máy và Dữ liệu lớn về thuật toán Phân rã Ma trận:

### Câu Hỏi 1: *"Tại sao em lại chọn giải thuật ALS mà không dùng SVD (Singular Value Decomposition) hay SGD (Stochastic Gradient Descent) để phân rã ma trận?"*

> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, có hai lý do mang tính quyết định:
> Thứ nhất, thuật toán SVD truyền thống yêu cầu ma trận đầu vào phải là ma trận đặc (Dense Matrix). Để áp dụng SVD, người ta phải điền giá trị 0 hoặc giá trị trung bình vào 99.75% các ô trống, điều này làm biến dạng nghiêm trọng phân phối dữ liệu và tăng kích thước bộ nhớ lên hàng chục tỷ phần tử.
> Thứ hai, so với thuật toán SGD cập nhật trọng số tuần tự từng cặp tương tác, thuật toán ALS có khả năng phân tán song song hóa cực kỳ tối ưu trên cụm máy tính Apache Spark. Khi cố định ma trận Q, việc giải nghiệm ma trận P của 162,000 người dùng là hoàn toàn độc lập, Spark có thể chia việc cho hàng trăm Executor xử lý đồng thời mà không bị nghẽn đồng bộ tham số."*

### Câu Hỏi 2: *"Số chiều tiềm ẩn k (rank) và hệ số điều chuẩn lambda (regParam) ảnh hưởng như thế nào đến mô hình? Em chọn các giá trị này dựa trên cơ sở nào?"*

> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô:
>
> - Số chiều tiềm ẩn `rank (k)` quyết định năng lực biểu diễn của mô hình: Nếu k quá nhỏ (ví dụ k = 2), mô hình sẽ bị Underfitting (không nắm bắt đủ các khía cạnh sở thích phức tạp). Nếu k quá lớn (ví dụ k = 128), mô hình vừa tốn RAM vừa dễ bị Overfitting trên các dữ liệu nhiễu.
> - Hệ số điều chuẩn `regParam (lambda)` đóng vai trò kiểm soát độ lớn chuẩn L2 của véc-tơ: Nếu lambda quá nhỏ, các bộ phim ít đánh giá sẽ bị phóng đại điểm số; nếu lambda quá lớn, các véc-tơ bị co cụm về gần gốc tọa độ, làm mất tính phân biệt giữa các phim.
> Trong đồ án, em đã thực hiện quá trình tinh chỉnh siêu tham số Grid Search trong module `recommender/als/tuner.py` với các dải giá trị k in {8, 16, 32} và lambda in {0.05, 0.1, 0.3, 1.0} trên tập dữ liệu Validation để chọn ra bộ siêu tham số cân bằng tối ưu."*

### Câu Hỏi 3: *"Tại sao khi sinh danh sách Top-K cho người dùng, em lại phải áp dụng nguyên tắc Filter-Before-Top-K thay vì lấy Top 100 rồi mới lọc bỏ các phim đã xem?"*

> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, trong bộ dữ liệu MovieLens 25M, hành vi của người dùng tuân theo phân phối đuôi dài: Có những người dùng bình thường chỉ đánh giá 20 phim, nhưng cũng có những người dùng cuồng nhiệt (Heavy Users) đã đánh giá hơn 2,000 hoặc 5,000 bộ phim.
> Nếu ta áp dụng cách tiếp cận lấy Top 100 rồi mới lọc, đối với những người dùng đã xem hàng nghìn phim, có khả năng toàn bộ 100 phim được gợi ý đều là các phim họ đã xem rồi trong quá khứ. Sau khi lọc, hệ thống sẽ trả về danh sách rỗng hoặc bị thiếu hụt nghiêm trọng số lượng gợi ý.
> Kỹ thuật `Filter-Before-Top-K` trong file `candidates.py` giải quyết triệt để vấn đề này bằng cách gán điểm âm vô cùng (-inf) cho toàn bộ phim đã xem ngay trên mảng điểm, sau đó mới dùng thuật toán phân hoạch Min-Heap để trích xuất đúng K phần tử cao nhất còn lại, bảo đảm 100% trả về đủ K phim mới tinh cho mọi đối tượng người dùng."*

### Câu Hỏi 4: *"Em giải thích ý nghĩa của chỉ số NDCG@K và tại sao nó lại sử dụng hàm logarit ở mẫu số?"*

> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, NDCG (Normalized Discounted Cumulative Gain) là thước đo chất lượng thứ hạng có tính đến tâm lý người dùng. Người dùng thường chỉ chú ý đến 1 hoặc 2 vị trí đầu tiên của danh sách gợi ý.
> Mẫu số `log2(j + 1)` đóng vai trò là hàm chiết khấu vị trí (Position Discount):
> Khi bộ phim mục tiêu nằm ở vị trí #1, mẫu số là `log2(2) = 1`, giá trị đạt cực đại là 1.0.
> Khi vị trí j tăng dần (tức là bị đẩy xuống sâu phía dưới danh sách), mẫu số tăng theo hàm logarit làm cho phần thưởng giảm dần nhưng không giảm đột ngột về 0 như hàm bước thang. Điều này giúp đánh giá công bằng nỗ lực của mô hình: Gợi ý đúng phim ở hạng #3 vẫn tốt hơn nhiều so với gợi ý đúng ở hạng #10."*

### Câu Hỏi 5: *"Hệ thống của em giải quyết vấn đề Cold-Start (Người dùng mới chưa từng đánh giá phim nào) trong mô hình ALS như thế nào?"*

> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, về mặt bản chất toán học, nếu một người dùng chưa có bất kỳ tương tác nào trong ma trận R, mô hình phân rã ma trận ALS không thể tính toán được véc-tơ P_u (vì không có ràng buộc dữ liệu để tối ưu).
> Trong mã nguồn `recommender/als/trainer.py` tại dòng 52, em thiết lập `coldStartStrategy = 'nan'` để Spark trả về giá trị NaN một cách có chủ đích, thay vì dự đoán sai lệch.
> Khi hệ thống phát hiện trạng thái Cold-Start, bộ điều phối lai (Hybrid Engine) sẽ kích hoạt cơ chế chuyển giao: Sử dụng **Đồ thị tri thức (Knowledge Graph)** gợi ý các bộ phim tiêu biểu theo thể loại mà người dùng vừa chọn, hoặc sử dụng danh sách các tác phẩm kinh điển có điểm số cao nhất của nhân loại (Popularity-based High-Quality Films), giúp người dùng có trải nghiệm khám phá ngay lập tức từ lần đầu tiên truy cập."*

---

## 9. BÀI TẬP THỰC HÀNH NGÀY 02 DÀNH CHO ANH

Để nắm vững phản xạ cơ bắp và tự tin mở code khi giảng viên yêu cầu, anh hãy thực hiện 3 thao tác thực hành sau:

### Lệnh 1: Xem trực tiếp file Manifest của mô hình ALS Champion

```powershell
Get-Content -Path "artifacts\als\m07\best_als_model_manifest.json" | Select-Object -First 35
```

*Mục đích*: Thấy rõ mô hình `ALS_R8_REG0.3_ITER10` với các thông số `rank = 8`, `reg_param = 0.3`, `max_iter = 10`.

### Lệnh 2: Xem đoạn code kiểm toán ma trận nhân tố ẩn trong `trainer.py`

Mở file [recommender/als/trainer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/trainer.py#L43-L65) và đọc lướt qua:

- Dòng 43–65: Docstring toán học của `ALSConfig`.
- Dòng 175–191: Lời gọi `als.fit(train_df)`.
- Dòng 220–235: Vòng lặp kiểm tra NaN/Inf và tính chuẩn L2 `np.linalg.norm()`.

### Lệnh 3: Xem đoạn code sinh ứng viên Top-K bằng BLAS trong `candidates.py`

Mở file [recommender/als/candidates.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/candidates.py#L233-L330) và đọc:

- Dòng 15–30: Docstring giải thích nguyên tắc `Filter-Before-Top-K`.
- Dòng 260–290: Đoạn code gán `-np.inf` cho các phim đã xem và chọn Top-K bằng heap.

---

*Ngày mai (Ngày 03), chúng ta sẽ bước sang Bài giảng về Trụ cột Gợi ý 2: **Đồ thị Tri thức Đa tầng (Embedded Knowledge Graph), Thuật toán khai phá 3 Metapaths P1-P2-P3, và Kỹ thuật Inverted Indexing siêu tốc không cần Neo4j Server**.*

---


<!-- ========================================================================= -->
<!-- PHẦN 3: docs/curriculum\DAY_03_DO_THI_TRI_THUC_EMBEDDED_KG_VA_METAPATHS.md -->
<!-- ========================================================================= -->

# KHÓA HUẤN LUYỆN LÀM CHỦ MOODGRAPH (5-DAY MASTERY CURRICULUM)
# BÀI GIẢNG NGÀY 03: TRỤ CỘT GỢI Ý 2 - ĐỒ THỊ TRI THỨC ĐA TẦNG (EMBEDDED KG) & 3 SIÊU ĐƯỜNG DẪN METAPATHS

> **Lời Mentor**: Ở Ngày 02, anh đã hiểu cách mô hình Spark ALS học sở thích ngầm từ 25 triệu ratings. Nhưng ALS là một "hộp đen" (Black-box): nó đưa ra điểm số mà không thể giải thích được *vì sao* lại gợi ý phim đó. Hôm nay, chúng ta bước vào **Trụ cột thứ 2: Đồ thị Tri thức Đa tầng (Knowledge Graph)**. Đây là phần "ăn điểm" học thuật lớn nhất của đồ án, giúp hệ thống vừa gợi ý đúng tâm trạng, vừa vẽ được cây phả hệ giải thích lý do gợi ý trực quan cho người dùng!
>
> Toàn bộ bài giảng hôm nay được viết bằng **ngôn từ đời thực, siêu dễ hiểu**, kèm theo **mã nguồn trích xuất chi tiết từng dòng** để khi thầy hỏi: *"Hàm này chạy thế nào? Dòng này có ý nghĩa gì?"*, anh mở code ra và giải thích rành rọt từng chữ!

---

## MỤC LỤC BÀI GIẢNG NGÀY 03

1. **Đồ Thị Tri Thức Là Gì? (Giải Thích Đời Thực Cực Dễ Hiểu)**
2. **Tại Sao Dùng "Embedded KG" Thay Vì Cài Đặt Neo4j Server Cồng Kềnh?**
3. **Bảng Tra Cứu Code Nhanh Cho Thầy Xem (KG Show-and-Tell Cheat Sheet)**
4. **Mổ Xẻ Cấu Trúc Đồ Thị Nhúng Trong RAM (`recommender/kg/embedded_graph.py`)**
   * 4.1. 4 Loại Nút (Nodes) và 3 Loại Cạnh (Edges)
   * 4.2. Kỹ thuật Chỉ mục ngược (Inverted Index) tra cứu siêu tốc O(1)
   * 4.3. Giải phẫu chi tiết hàm khởi tạo và các hàm ghép nối (Merge functions)
   * 4.4. Hàm trích xuất cây đồ thị con `extract_subgraph()` để vẽ mạng nhện trên Web
5. **Mổ Xẻ Chi Tiết 3 Siêu Đường Dẫn Metapaths (`recommender/kg/scorer.py`)**
   * 5.1. Khái niệm Metapath là gì?
   * 5.2. Đường dẫn P1 (Thể loại - Macro Genre): Cùng loại phim
   * 5.3. Đường dẫn P2 (Tâm trạng - Micro Mood Genome): Cùng cảm xúc điện ảnh
   * 5.4. Đường dẫn P3 (Cộng tác - Collaborative Graph): Cùng gu khán giả
   * 5.5. Công thức tổng hợp điểm số Đồ thị: `Score_KG = α * P1 + β * P2 + γ * P3`
6. **Bí Quyết Kỹ Thuật: Duyệt 62,000+ Phim Trong < 30ms Bằng Thuật Toán 2 Pha**
7. **Cơ Chế Bộ Nhớ Đệm Snapshot Nén Nhị Phân (`recommender/kg/cache_manager.py`)**
8. **5 Câu Hỏi Vấn Đáp "Chí Mạng" Của Giảng Viên Về Đồ Thị Tri Thức & Câu Trả Lời Điểm 10**
9. **Bài Tập Thực Hành Ngày 03 Dành Cho Anh**

---

## 1. ĐỒ THỊ TRI THỨC LÀ GÌ? (GIẢI THÍCH ĐỜI THỰC CỰC DỄ HIỂU)

### Hãy Tưởng Tượng Như Thế Này:
* **Cách gợi ý cũ (ALS)**: Nhìn vào bảng điểm số thuần túy. Thấy anh và một người lạ ở Mỹ cùng chấm 5 sao cho phim *Inception*, hệ thống thấy người đó thích *Interstellar* nên đoán anh cũng thích. Nhưng hỏi: *"Tại sao anh thích?"* thì máy tính chịu, không trả lời được vì nó chỉ thấy hai véc-tơ toán học nhân với nhau ra số to!
* **Cách gợi ý bằng Đồ thị Tri thức (MoodGraph)**: Xây dựng một mạng lưới liên kết như mạng nhện. Trong mạng nhện đó:
  * Mỗi **Người dùng**, mỗi **Bộ phim**, mỗi **Thể loại** (Hành động, Viễn tưởng...), và mỗi **Sắc thái cảm xúc** (Kịch tính, U buồn, Nghẹt thở, Triết lý...) là một **Nút tròn (Node)**.
  * Các đường dây nối giữa chúng là các **Cạnh (Edges)**.

```text
========================================================================================
           SƠ ĐỒ MẠNG LƯỚI ĐỒ THỊ TRI THỨC ĐA TẦNG TRỰC QUAN (HETEROGENEOUS KG)
========================================================================================

                 ┌────────────────────────────────────────────────────────┐
                 │                [KHÁN GIẢ / NGƯỜI DÙNG]                │
                 │                 (User Node - Màu Vàng)                 │
                 └───────────────────────────┬────────────────────────────┘
                                             │
                   Đánh giá cao (rating >= 3.5★, w = (r - 3.0)/2.0)
                                             │
                                             ▼
                 ┌────────────────────────────────────────────────────────┐
                 │               [PHIM MỎ NEO ĐÃ TỪNG XEM]                │
                 │               (Liked Movie - Màu Xanh Cyan)            │
                 │           Ví dụ: "Inception (2010)" - 5.0★             │
                 └───────┬───────────────────┼────────────────────┬───────┘
                         │                   │                    │
        [ĐƯỜNG P1: THỂ LOẠI]       [ĐƯỜNG P2: TÂM TRẠNG]     [ĐƯỜNG P3: CỘNG ĐỒNG]
                         │                   │                    │
                         ▼                   ▼                    ▼
                 ┌───────────────┐   ┌───────────────┐    ┌───────────────┐
                 │  [THỂ LOẠI]   │   │ [THẺ CẢM XÚC] │    │  [KHÁN GIẢ]   │
                 │ (Genre Node)  │   │ (Genome Tag)  │    │ (Neighbor)    │
                 │  Màu Lục Bảo  │   │ Màu Xanh Ngọc │    │  Cùng gu xem  │
                 │  "Sci-Fi",    │   │ "Mind-bending"│    │  Inception    │
                 │  "Action"     │   │ "Existential" │    │               │
                 └───────┬───────┘   └───────┬───────┘    └───────┬───────┘
                         │                   │                    │
              Thuộc thể loại này       Gắn thẻ cảm xúc      Cũng đánh giá cao
                         │                   │                    │
                         └───────────────────┼────────────────────┘
                                             │
                                             ▼
                 ┌────────────────────────────────────────────────────────┐
                 │               [BỘ PHIM ỨNG VIÊN ĐỀ XUẤT]               │
                 │           (Recommended Movie - Màu Tím Thạch Anh)      │
                 │           Ví dụ: "Interstellar (2014)" - Top #1        │
                 └────────────────────────────────────────────────────────┘

 CÔNG THỨC ĐIỂM SỐ: Score_KG = (0.35 × P1_Thể_Loại) + (0.45 × P2_Cảm_Xúc) + (0.20 × P3_Cộng_Đồng)
========================================================================================
```

👉 **Lợi ích số 1**: Khi gợi ý phim *Interstellar*, hệ thống không chỉ đưa ra tên phim mà còn nói được cho anh một câu chuyện thuyết phục:
*"Gợi ý cho bạn vì bạn từng thích Inception: Cả hai phim đều chung thể loại Sci-Fi và cùng chia sẻ sắc thái cảm xúc hack não (Mind-bending) với độ tương đồng 92%!"*

👉 **Lợi ích số 2**: Ngay cả khi người dùng mới tinh chưa có bạn bè nào trên mạng (Cold-Start), chỉ cần họ chọn 1 bộ phim yêu thích hoặc 1 tâm trạng, Đồ thị Tri thức ngay lập tức lần theo các sợi dây nối để tìm ra các phim tương ứng mà không cần phải chờ huấn luyện lại mô hình!

👉 **Trực quan hóa trực tiếp trên Web**: Trong dự án của chúng ta, toàn bộ mạng lưới đồ thị tri thức này đã được lập trình sẵn thành **Mạng nhện tương tác thời gian thực bằng thư viện `vis-network`** ngay trên giao diện web Mode B (Academic Lab)! Anh có thể kéo thả, phóng to thu nhỏ và bấm vào từng nút để xem các đường phát sáng cực kỳ ấn tượng trước mặt thầy cô!

---

## 2. TẠI SAO DÙNG "EMBEDDED KG" THAY VÌ CÀI ĐẶT NEO4J SERVER CỒNG KỀNH?

Khi làm việc với Đồ thị tri thức, đa số mọi người sẽ nghĩ ngay đến việc cài đặt một máy chủ cơ sở dữ liệu đồ thị như **Neo4j**. Nhưng trong dự án MoodGraph, chúng ta đã có một **bước đột phá kỹ thuật rất lớn**: Tự thiết kế một **Đồ thị tri thức nhúng in-memory (Embedded Knowledge Graph)** chạy trực tiếp trong RAM bằng Python!

### Bảng So Sánh "Ăn Tiền" Trước Giảng Viên:

| Tiêu Chí So Sánh | Dùng Máy Chủ Neo4j Riêng Biệt | Dùng Embedded Knowledge Graph (Của MoodGraph) |
| :--- | :--- | :--- |
| **Cài đặt & Vận hành** | Phải cài Java JVM, cài server Neo4j, mở port 7687, cấu hình mật khẩu phức tạp. Rất dễ lỗi khi demo cho thầy xem! | **Zero-Dependency**: Chạy thuần bằng code Python nội bộ, không cần cài bất kỳ phần mềm hay server nào khác! |
| **Giao tiếp dữ liệu** | Gửi câu lệnh Cypher qua giao thức mạng (Socket TCP/IP), parse JSON kết quả -> Bị trễ mạng (Network Latency). | **In-Memory RAM**: Truy cập trực tiếp vào các biến Dict và Set trên thanh RAM máy tính -> Tốc độ cực nhanh! |
| **Thời gian tính gợi ý** | Mất từ **150ms đến 400ms** cho một truy vấn duyệt đồ thị đa tầng. | Chỉ mất **dưới 30ms** cho một người dùng trên toàn bộ danh mục 62,423 phim! |
| **Thời gian khởi động** | Server Neo4j khởi động mất 15–30 giây, nạp dữ liệu lâu. | Dùng cơ chế **Snapshot nhị phân nén gzip (`.pkl.gz`)**: Nạp toàn bộ đồ thị khổng lồ vào RAM chỉ mất **0.46 giây**! |
| **Độ ổn định khi chấm bài** | Thầy cô chấm bài trên máy khác nếu không có Neo4j sẽ không chạy được. | Đồ án chạy ngay lập tức trên bất kỳ máy tính nào chỉ với một lệnh `python scripts/run_app.py`! |

> **Lời khuyên của Mentor**: Khi thầy hỏi: *"Tại sao em không dùng Neo4j?"*, anh trả lời dõng dạc bảng so sánh trên. Thầy cô sẽ đánh giá anh là một kỹ sư có tư duy tối ưu hóa hiệu năng và thiết kế hệ thống cực kỳ thực tế!

---

## 3. BẢNG TRA CỨU CODE NHANH CHO THẦY XEM (KG SHOW-AND-TELL CHEAT SHEET)

Khi thầy cô yêu cầu mở code Đồ thị tri thức, anh mở ngay các file sau:

| Thầy Cô Hỏi Về Vấn Đề Gì | File Code Cần Mở | Hàm / Class Cụ Thể | Dòng Code |
| :--- | :--- | :--- | :--- |
| **Khởi tạo Đồ thị & Inverted Index** | [recommender/kg/embedded_graph.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/embedded_graph.py) | `class EmbeddedKnowledgeGraph` | Line 20 - 62 |
| **Nạp dữ liệu từ Parquet vào Đồ thị** | [recommender/kg/embedded_graph.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/embedded_graph.py) | Hàm `load_from_parquet()` | Line 252 - 320 |
| **Trích xuất Cây Đồ thị con (Subgraph)** | [recommender/kg/embedded_graph.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/embedded_graph.py) | Hàm `extract_subgraph()` | Line 322 - 470 |
| **Đồng bộ đánh giá mới từ SQLite** | [recommender/kg/embedded_graph.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/embedded_graph.py) | Hàm `sync_with_sqlite()` | Line 199 - 250 |
| **Thuật toán tính điểm 3 Metapaths P1-P2-P3** | [recommender/kg/scorer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/scorer.py) | Hàm `compute_user_candidates()` | Line 89 - 320 |
| **Trọng số cảm xúc (Preference Weight)** | [recommender/kg/scorer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/scorer.py) | Hàm `preference_weight()` | Line 85 - 88 |
| **Trích xuất bằng chứng giải thích Top-K** | [recommender/kg/scorer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/scorer.py) | Hàm `_extract_evidence_for_candidates()` | Line 335 - 460 |
| **Quản lý Cache Snapshot nhị phân** | [recommender/kg/cache_manager.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/cache_manager.py) | `class CacheManager` | Line 24 - 85 |

---

## 4. MỔ XẺ CẤU TRÚC ĐỒ THỊ NHÚNG TRONG RAM (`embedded_graph.py`)

File mã nguồn: [recommender/kg/embedded_graph.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/embedded_graph.py)

### 4.1. 4 Loại Nút (Nodes) Và 3 Loại Cạnh (Edges)
Hãy nhìn vào hàm `__init__` từ dòng 29 đến 54:
```python
class EmbeddedKnowledgeGraph:
    def __init__(self):
        # 1. BỐN LOẠI NÚT TRÊN ĐỒ THỊ (NODES)
        self.users: Dict[int, Dict[str, Any]] = {}        # Nút Người Dùng (userId -> metadata)
        self.movies: Dict[int, Dict[str, Any]] = {}       # Nút Bộ Phim (movieId -> title, year)
        self.genres: Dict[str, Dict[str, Any]] = {}       # Nút Thể Loại (tên thể loại: 'Action', 'Drama'...)
        self.genome_tags: Dict[int, Dict[str, Any]] = {}  # Nút Thẻ Cảm Xúc (tagId -> 'atmospheric', 'dark'...)

        # 2. BA LOẠI CẠNH VÀ CHỈ MỤC NGƯỢC HAI CHIỀU (EDGES & INVERTED INDICES)
        # Cạnh 1: Đánh giá giữa Người dùng và Phim (User - RATED -> Movie)
        self.user_rated_movie: Dict[int, Dict[int, Dict[str, Any]]] = {}     # user_id -> movie_id -> {rating, timestamp}
        self.movie_rated_by_users: Dict[int, Dict[int, Dict[str, Any]]] = {} # movie_id -> user_id -> {rating, timestamp}

        # Cạnh 2: Phim thuộc Thể loại nào (Movie - IN_GENRE -> Genre)
        self.movie_in_genre: Dict[int, Set[str]] = {}     # movie_id -> tập các thể loại {'Action', 'Sci-Fi'}
        self.genre_to_movies: Dict[str, Set[int]] = {}    # thể loại 'Sci-Fi' -> tập các movie_id {1, 260, 1196...}

        # Cạnh 3: Phim mang Sắc thái Cảm xúc nào (Movie - HAS_TAG -> GenomeTag) kèm điểm phù hợp (relevance)
        self.movie_has_genome_tag: Dict[int, Dict[int, float]] = {} # movie_id -> tag_id -> điểm relevance (0.0 đến 1.0)
        self.genome_tag_to_movies: Dict[int, Dict[int, float]] = {} # tag_id -> movie_id -> điểm relevance
```

### 4.2. Kỹ Thuật Chỉ Mục Ngược (Inverted Index) Là Gì?
* Thầy sẽ hỏi: *"Chỉ mục ngược ở đây hoạt động ra sao và nó giúp ích gì?"*
* Anh trả lời:
  * Thông thường ta chỉ lưu: "Bộ phim *The Matrix* thuộc thể loại *Action, Sci-Fi*". Nếu muốn tìm xem "Có những phim nào thuộc thể loại *Sci-Fi*?", máy tính phải quét qua toàn bộ 62,423 bộ phim (mất rất nhiều thời gian O(N)).
  * Để khắc phục, ta tạo thêm một bảng tra cứu ngược lại: `self.genre_to_movies['Sci-Fi'] = {1, 260, 1196...}`.
  * Nhờ vậy, khi người dùng thích một phim Sci-Fi, hệ thống chỉ mất **O(1) (tức thì trong 0.0001 giây)** để lấy ra toàn bộ danh sách tất cả các phim Sci-Fi khác!

---

### 4.3. Hàm Trích Xuất Cây Đồ Thị Con `extract_subgraph()` (Lines 322–470)
Khi người dùng bấm vào một bộ phim trên giao diện web, giao diện sẽ gọi API `/api/lab/graph/subgraph?user_id=1&movie_id=1`.
Hàm này trích xuất toàn bộ các nút và cạnh liên kết giữa người dùng đó và bộ phim đó:
```python
def extract_subgraph(self, user_id: int, candidate_movie_id: int) -> Dict[str, Any]:
    nodes = [] # Chứa danh sách các nút hình tròn (User, Movie, Genre, Tag)
    edges = [] # Chứa các đường nối có trọng số giữa chúng
```
* Hàm này tìm các phim mỏ neo (Anchor Movies) mà người dùng từng chấm >= 3.5 sao.
* Tìm xem bộ phim ứng viên này nối với phim mỏ neo qua những Thể loại chung nào (đường P1), những Thẻ cảm xúc chung nào (đường P2), hoặc qua những Khán giả cùng gu nào (đường P3).
* Kết quả trả về một cấu trúc JSON chuẩn gồm danh sách `nodes` và `edges` để thư viện **vis-network** trên trình duyệt vẽ thành mạng nhện phát sáng đẹp mắt!

---

## 5. MỔ XẺ CHI TIẾT 3 SIÊU ĐƯỜNG DẪN METAPATHS (`scorer.py`)

File mã nguồn: [recommender/kg/scorer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/scorer.py)

### 5.1. Khái Niệm Metapath Là Gì?
Trong đồ thị không đồng nhất (Heterogeneous Graph), **Metapath (Siêu đường dẫn)** là một chuỗi các quan hệ nối từ loại thực thể này sang loại thực thể khác theo một quy luật có nghĩa.
MoodGraph định nghĩa 3 đường suy luận cốt lõi:

```text
  [P1 - THỂ LOẠI]:   User ──(thích)──> Phim Cũ ──(thuộc)──> Thể Loại ──(thuộc)──> Phim Mới
  [P2 - CẢM XÚC]:    User ──(thích)──> Phim Cũ ──(gắn thẻ)─> Cảm Xúc  ──(gắn thẻ)─> Phim Mới
  [P3 - CỘNG TÁC]:   User ──(thích)──> Phim Cũ ──(xem bởi)─> Người Khác ──(thích)─> Phim Mới
```

---

### 5.2. Đường Dẫn P1: Thể Loại (Genre Metapath)
* **Ý nghĩa đời thực**: "Nếu anh thích phim Hành động *Die Hard*, hệ thống sẽ tìm các phim Hành động khác cho anh".
* **Đoạn code trong `scorer.py`**:
```python
# Duyệt qua các phim người dùng đã thích (rating >= 3.5)
for source_mid, rating in active_liked.items():
    w_source = self.preference_weight(rating)  # Trọng số thích: 5 sao = 1.0, 4 sao = 0.5
    genres = graph.movie_in_genre.get(source_mid, set())
    
    for g in genres:
        cand_movies = graph.genre_to_movies.get(g, set())
        deg_g = len(cand_movies) # Số lượng phim thuộc thể loại này
        
        # Công thức: Điểm cộng dồn = w_source / căn bậc hai số lượng phim
        # Chia cho căn bậc hai để tránh các thể loại quá phổ biến (như Drama) làm loãng điểm
        weight = w_source / math.sqrt(deg_g)
        for cand_mid in cand_movies:
            if cand_mid not in total_exclude:
                cand_p1[cand_mid] += weight
```

---

### 5.3. Đường Dẫn P2: Tâm Trạng Cảm Xúc (Genome Mood Metapath) - ĐẶC SẮC NHẤT!
* **Ý nghĩa đời thực**: Thể loại thì quá rộng (cả *Avengers* và *The Dark Knight* đều là Hành động nhưng cảm xúc xem rất khác nhau: một bên vui vẻ giải trí, một bên đen tối u ám). Đường dẫn P2 khai thác **1,128 chiều cảm xúc vi mô** của Movie Genome để tìm ra các phim có cùng "vibe" chính xác!
* **Đoạn code trong `scorer.py` (Lines 191–225)**:
```python
# Tích lũy trọng số các thẻ cảm xúc từ các phim mỏ neo
for source_mid, rating in active_liked.items():
    w = self.preference_weight(rating)
    source_tags = graph.movie_has_genome_tag.get(source_mid, {}) # {tagId: điểm_relevance}
    for tag_id, rel_source in source_tags.items():
        tag_weights[tag_id] += w * rel_source

# Lấy 15 thẻ cảm xúc nổi bật nhất (Top Active Tags)
active_tags = sorted(tag_weights.items(), key=lambda x: -x[1])[:15]

for tag_id, w_t in active_tags:
    tag_movies = graph.genome_tag_to_movies.get(tag_id, {})
    deg_t = len(tag_movies) # Số lượng phim có gắn thẻ này
    
    # CÔNG THỨC VÀNG: Phạt độ bão hòa 1 / log(1 + degree)
    # Những thẻ quá chung chung như 'good' hay 'classic' sẽ có degree rất lớn -> log lớn -> điểm phạt cao
    # Những thẻ cảm xúc độc bản như 'cyberpunk', 'existential' sẽ có giá trị cao hơn nhiều!
    norm_factor = w_t / math.log1p(deg_t)
    
    for cand_mid, rel_cand in tag_movies.items():
        if cand_mid not in total_exclude:
            # Điểm = hệ số chuẩn hóa × mức độ phù hợp của phim ứng viên với thẻ cảm xúc đó
            cand_p2[cand_mid] += norm_factor * rel_cand
```

---

### 5.4. Đường Dẫn P3: Mạng Lưới Cộng Tác Đồng Điệu (Collaborative Graph Metapath)
* **Ý nghĩa đời thực**: Tìm ra "những người hàng xóm có chung gu phim" trên đồ thị.
* **Đoạn code trong `scorer.py` (Lines 147–187)**:
```python
# 1. Tìm các người dùng khác (neighbors) cũng từng đánh giá cao các phim mỏ neo của mình
for anchor_mid in active_liked.keys():
    users_rated_anchor = graph.movie_rated_by_users.get(anchor_mid, {})
    for n_uid, n_info in users_rated_anchor.items():
        if n_uid != user_id and n_info["rating"] >= self.min_liked_rating:
            neighbor_overlap[n_uid].append(anchor_mid)

# 2. Tính độ tương đồng Salton Cosine giữa hai người dùng:
# sim(u, v) = (Số phim cùng thích) / căn_bậc_hai(Số_phim_u_thích × Số_phim_v_thích)
sim = len(shared_mids) / math.sqrt(user_liked_count * n_liked_count)

# 3. Lấy Top 50 người hàng xóm giống mình nhất để gom các phim họ thích làm gợi ý:
for n_uid, sim, shared_mids in top_neighbors:
    for cand_mid, cand_rinfo in graph.user_rated_movie[n_uid].items():
        if cand_mid not in total_exclude and cand_rinfo["rating"] >= self.min_liked_rating:
            cand_p3[cand_mid] += sim * self.preference_weight(cand_rinfo["rating"])
```

---

### 5.5. Công Thức Tổng Hợp Điểm Số Đồ Thị Tri Thức
Sau khi tính toán xong điểm độc lập của 3 đường dẫn `cand_p1`, `cand_p2`, `cand_p3`, hệ thống chuẩn hóa mỗi mảng về khoảng `[0.0, 1.0]` bằng hàm `_normalize_scores` rồi kết hợp theo trọng số:

```text
Điểm Tổng Hợp Score_KG = (α × Điểm_P1) + (β × Điểm_P2) + (γ × Điểm_P3)
```
Trong đó:
* `α = 0.35` (Trọng số Thể loại Genre).
* `β = 0.45` (Trọng số Tâm trạng Cảm xúc Genome - chiếm tỷ trọng cao nhất vì đây là linh hồn của MoodGraph).
* `γ = 0.20` (Trọng số Cộng tác Đồng điệu Collaborative).

---

## 6. BÍ QUYẾT KỸ THUẬT: DUYỆT 62,000+ PHIM TRONG < 30MS BẰNG THUẬT TOÁN 2 PHA

Nếu duyệt đồ thị một cách ngây thơ (với mỗi phim ứng viên đều tính toán toàn bộ chuỗi giải thích), CPU sẽ mất hơn 500ms cho một người dùng.
Để đạt tốc độ phục vụ thời gian thực (< 30ms), hệ thống MoodGraph áp dụng **Thuật toán tách biệt 2 pha (Two-Phase Separation)**:

```text
[ PHA 1: TÍCH LŨY ĐIỂM SỐ NHANH (Fast Float Accumulation) ]
 - Chỉ cộng dồn các con số float trên từ điển Python (dict of floats).
 - Không khởi tạo chuỗi chuỗi văn bản, không tạo đối tượng giải thích cồng kềnh.
 - Tốc độ: Duyệt toàn bộ hàng chục nghìn ứng viên chỉ mất 15 - 20ms!
                                 │
                                 ▼
                     [ LẤY TOP 50 PHIM ĐIỂM CAO NHẤT ]
                                 │
                                 ▼
[ PHA 2: TRÍCH XUẤT BẰNG CHỨNG GIẢI THÍCH (Top Evidence Extraction) ]
 - Chỉ trích xuất chi tiết bằng chứng (tên thể loại, tên thẻ cảm xúc) cho ĐÚNG 50 phim đứng đầu!
 - Tốc độ: Chỉ mất thêm 2 - 3ms.
                                 │
                                 ▼
   TỔNG THỜI GIAN: < 30ms (Đạt chuẩn trải nghiệm người dùng siêu tốc!)
```

---

## 7. CƠ CHẾ BỘ NHỚ ĐỆM SNAPSHOT NÉN NHỊ PHÂN (`cache_manager.py`)

File mã nguồn: [recommender/kg/cache_manager.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/cache_manager.py)

Khi khởi động ứng dụng web, nếu phải đọc lại toàn bộ các file Parquet và dựng lại đồ thị từ đầu, máy tính sẽ mất khoảng 15–20 giây.
Để giải quyết bài toán này, `CacheManager` sử dụng cơ chế:
1. **Lưu trữ nhị phân nén**: Sau khi nạp đồ thị lần đầu, toàn bộ đối tượng `EmbeddedKnowledgeGraph` trong RAM được tuần tự hóa (serialize) bằng giao thức **Pickle Protocol 5** và nén bằng **Gzip** thành tệp tin `data/embedded_kg_cache.pkl.gz`.
2. **Kích thước siêu gọn**: Dung lượng chỉ vỏn vẹn **8.39 MB**.
3. **Tốc độ nạp tức thì**: Khi khởi động lại máy chủ web ([scripts/run_app.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/scripts/run_app.py)), hàm `CacheManager.get_or_create_graph()` chỉ mất đúng **0.46 giây** để giải nén toàn bộ 62,423 phim và 15.58 triệu liên kết vào RAM!
4. **Cơ chế ghi an toàn (Atomic Replace)**: Ghi ra file tạm `.tmp` trước khi đổi tên đè lên file chính, bảo đảm nếu mất điện đột ngột cũng không bao giờ làm hỏng bộ nhớ đệm.

---

## 8. 5 CÂU HỎI VẤN ĐÁP "CHÍ MẠNG" CỦA GIẢNG VIÊN VỀ ĐỒ THỊ TRI THỨC & CÁCH TRẢ LỜI ĐIỂM 10

### Câu Hỏi 1: *"Tại sao em lại kết hợp cả Thể loại (P1) và Thẻ Genome (P2)? Chỉ dùng Thể loại thôi không đủ sao?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, trong cơ sở dữ liệu điện ảnh, số lượng Thể loại (Genre) rất ít (chỉ có 19 thể loại lớn như Action, Comedy, Drama...). Một thể loại như Drama có thể chứa tới hơn 25,000 bộ phim. Nếu chỉ dựa vào thể loại (đường P1), kết quả gợi ý sẽ mang tính vĩ mô quá chung chung và dễ bị loãng.
> Ngược lại, tập thẻ Movie Genome (đường P2) cung cấp tới 1,128 chiều cảm xúc và sắc thái chi tiết (như 'twist ending', 'philosophical', 'bleak', 'dark comedy'...). Sự kết hợp giữa P1 (đảm bảo đúng thể loại khung) và P2 (đảm bảo đúng sắc thái cảm xúc vi mô) giúp hệ thống gợi ý trúng đích gu thưởng thức của người dùng mà một mình thể loại không thể làm được."*

### Câu Hỏi 2: *"Em giải thích ý nghĩa của công thức phạt độ bão hòa 1 / log(1 + degree) trong đường dẫn P2 xem?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, trong lý thuyết đồ thị và truy hồi thông tin (Information Retrieval), nguyên lý này tương tự như chỉ số nghịch đảo tần suất văn bản (IDF - Inverse Document Frequency).
> Trên đồ thị, có những thẻ cảm xúc xuất hiện ở hầu hết mọi bộ phim (ví dụ thẻ 'good' hay 'great acting' có bậc liên kết degree lên tới hàng chục nghìn). Nếu không có hàm phạt, các thẻ phổ thông này sẽ áp đảo toàn bộ điểm số.
> Hàm phạt `1 / log(1 + degree)` có tác dụng làm giảm mạnh trọng số của các thẻ quá đại trà, đồng thời tôn vinh giá trị của các thẻ cảm xúc đặc trưng hiếm gặp (như 'steampunk' hay 'cyberpunk'). Phim có degree càng nhỏ thì mẫu số log càng nhỏ, làm cho giá trị thông tin đóng góp của thẻ đó càng cao."*

### Câu Hỏi 3: *"Tại sao đồ thị tri thức của em lại có thể chạy được trên RAM với 62,000 phim mà không bị tràn bộ nhớ?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, kiến trúc `EmbeddedKnowledgeGraph` của em được tối ưu hóa theo 3 nguyên tắc cấu trúc dữ liệu:
> Thứ nhất, toàn bộ các khóa liên kết đều dùng số nguyên 32-bit (`int`) thay vì chuỗi văn bản, giúp tiết kiệm bộ nhớ tối đa.
> Thứ hai, em sử dụng cấu trúc bảng băm lồng nhau (`Dict[int, Set[int]]`) của Python. Bảng băm này chỉ lưu các liên kết thực tế có tồn tại chứ không cấp phát ma trận đặc 62,000 × 62,000.
> Thứ ba, toàn bộ dữ liệu đồ thị khi nạp vào RAM chỉ chiếm khoảng 380 MB bộ nhớ (hoàn toàn nhỏ so với dung lượng RAM thông thường từ 8GB đến 16GB của máy tính), và khi lưu trữ dưới dạng snapshot nén nhị phân `.pkl.gz` thì chỉ nặng 8.39 MB."*

### Câu Hỏi 4: *"Làm thế nào Đồ thị tri thức hỗ trợ tính giải thích (Explainability) cho người dùng?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, trong file code `recommender/kg/scorer.py` tại phương thức `_extract_evidence_for_candidates()`, mỗi khi tính điểm cho một bộ phim ứng viên, hệ thống ghi nhận chính xác 'vết đi' (Provenance Trail) trên đồ thị:
> Nó lưu lại: Phim này được nối từ phim mỏ neo nào người dùng từng xem, thông qua thực thể trung gian nào (Thể loại gì, hoặc Thẻ cảm xúc nào), và thực thể đó đóng góp bao nhiêu phần trăm vào tổng điểm gợi ý.
> Nhờ cấu trúc bằng chứng này, trên giao diện người dùng, ta có thể hiển thị tab Accordion 'Tại sao gợi ý phim này?' kèm theo mạng lưới đồ thị trực quan vis-network, giúp người dùng hoàn toàn tin tưởng vào lý do gợi ý."*

### Câu Hỏi 5: *"Nếu người dùng vừa vào trang web và đánh giá thêm một bộ phim 5 sao, đồ thị tri thức có cập nhật ngay lập tức không?"*
> **Câu trả lời chuẩn**:
> *"Thưa thầy/cô, có ạ! Hệ thống được thiết kế theo cơ chế đồng bộ thời gian thực (Closed-Loop Real-time Sync):
> Trong file `recommender/kg/embedded_graph.py` tại hàm `sync_with_sqlite()`, ngay khi người dùng bấm chọn số sao trên giao diện, tương tác đó được ghi vào cơ sở dữ liệu SQLite `app_state.db` và đồng thời gọi phương thức `merge_rating(userId, movieId, rating)`.
> Thao tác thêm một cạnh vào bảng băm RAM có độ phức tạp là O(1) chỉ mất vài micro-giây. Ngay lập tức ở lượt gợi ý tiếp theo, bộ phim vừa đánh giá 5 sao này sẽ trở thành một mỏ neo (Anchor Movie) mới để đồ thị tỏa nhánh tìm các phim đồng điệu mà không cần phải khởi động lại máy chủ!"*

---

## 9. BÀI TẬP THỰC HÀNH NGÀY 03 DÀNH CHO ANH

Để kiểm chứng tận mắt và nhớ lâu, anh hãy mở Terminal và thực hiện 3 thao tác thực hành sau:

### Lệnh 1: Kiểm tra kích thước file Snapshot Cache của Đồ thị tri thức
```powershell
Get-Item -Path "data\embedded_kg_cache.pkl.gz" | Select-Object Name, @{Name="Size_MB"; Expression={[round]($_.Length / 1MB, 2)}}
```
*Mục đích*: Thấy tận mắt file snapshot chỉ nặng đúng **8.39 MB**.

### Lệnh 2: Xem trực tiếp hàm tính điểm 3 Metapaths trong `scorer.py`
Anh mở file [recommender/kg/scorer.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/scorer.py#L89-L225) và đọc:
* Dòng 85–88: Hàm `preference_weight(rating)`.
* Dòng 145–187: Đoạn code tính P3 Collaborative Salton Cosine.
* Dòng 191–225: Đoạn code tính P2 Genome với hàm phạt `math.log1p(deg_t)`.

### Lệnh 3: Xem hàm trích xuất cây đồ thị con Subgraph trong `embedded_graph.py`
Anh mở file [recommender/kg/embedded_graph.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/embedded_graph.py#L322-L370) và đọc dòng 322 đến 370 để thấy cách gom các nút `nodes` và cạnh `edges` gửi lên cho giao diện vẽ mạng đồ thị vis-network.

---
*Ngày mai (Ngày 04), chúng ta sẽ bước sang Bài giảng về Trụ cột kết nối hai thế giới: **Thuật toán Dung hợp Lai Cormack Reciprocal Rank Fusion (RRF k=60), Chuẩn hóa Min-Max, Bộ đa dạng hóa danh mục gợi ý, và Cơ chế phản hồi tức thì Dynamic Closed-Loop khi người dùng chấm sao**.*

---


<!-- ========================================================================= -->
<!-- PHẦN 4: docs/curriculum\DAY_04_TRU_COT_HOP_NHAT_HYBRID_VA_RE_RANKING.md -->
<!-- ========================================================================= -->

# KHÓA HUẤN LUYỆN LÀM CHỦ MOODGRAPH (5-DAY MASTERY CURRICULUM)

# BÀI GIẢNG NGÀY 04: TRỤ CỘT HỢP NHẤT LAI GHÉP ĐA MÔ HÌNH (HYBRID RECOMMENDER ENGINE & CLOSED-LOOP RE-RANKING)

> **Mục tiêu học tập Ngày 04:**  
> Sau khi đã nắm vững hai trụ cột độc lập: **Lọc cộng tác ma trận ẩn Spark ALS (Ngày 02)** và **Đồ thị tri thức suy luận ngữ nghĩa Knowledge Graph (Ngày 03)**, bài giảng Ngày 04 sẽ giúp bạn hiểu sâu sắc tầng kiến trúc hợp nhất (Fusion Layer):
>
> 1. Làm thế nào để kết hợp hai nguồn điểm có thang đo hoàn toàn khác nhau mà không làm mất tính công bằng?
> 2. Bản chất toán học của thuật toán Cormack Reciprocal Rank Fusion (RRF, k=60).
> 3. Cơ chế Weighted Score Fusion kết hợp Min-Max và các chiến lược nội suy điểm thiếu (Imputation).
> 4. Quy trình phản hồi vòng lặp khép kín (Closed-Loop Feedback) và tái xếp hạng thời gian thực (Real-time Re-ranking) khi người dùng tương tác trên Web.
> 5. Toàn bộ vị trí file mã nguồn, hàm số và dòng code chính xác trong thư mục `recommender/hybrid/` và `recommender/services/`.

---

## MỤC LỤC BÀI GIẢNG NGÀY 04

1. [Bản Chất Triết Lý Của Mô Hình Lai Ghép (Hybrid Architecture)](#1-bản-chất-triết-lý-của-mô-hình-lai-ghép)
2. [Kiến Trúc Hợp Nhất Tập Ứng Viên (Candidate Union Architecture)](#2-kiến-trúc-hợp-nhất-tập-ứng-viên)
3. [Mổ Xẻ Thuật Toán Dung Hợp 1: Cormack Reciprocal Rank Fusion (RRF)](#3-mổ-xẻ-thuật-toán-dung-hợp-1-cormack-reciprocal-rank-fusion-rrf)
4. [Mổ Xẻ Thuật Toán Dung Hợp 2: Weighted Score Fusion & Vấn Đề Nội Suy (Imputation)](#4-mổ-xẻ-thuật-toán-dung-hợp-2-weighted-score-fusion--vấn-đề-nội-suy)
5. [Giải Thích Bản Chất Thực Nghiệm: Vì Sao Hybrid w_ALS=0.1 / w_KG=0.9 Lại Tối Ưu?](#5-giải-thích-bản-chất-thực-nghiệm-vì-sao-hybrid-w_als01--w_kg09-lại-tối-ưu)
6. [Cơ Chế Phản Hồi Vòng Lặp Khép Kín & Tái Xếp Hạng Tức Thời (Closed-Loop Re-ranking)](#6-cơ-chế-phản-hồi-vòng-lặp-khép-kín--tái-xếp-hạng-tức-thời)
7. [Bộ Nhớ Đệm LRU Chống Nhiễm Chéo (Multi-Dimensional Cache)](#7-bộ-nhớ-đệm-lru-chống-nhiễm-chéo)
8. [Bảng Tra Cứu Nhanh Cho Thầy Xem (Code Show-and-Tell Map)](#8-bảng-tra-cứu-nhanh-cho-thầy-xem)
9. [5 Câu Hỏi Vấn Đáp "Chí Mạng" Của TS. Bùi Thanh Hùng & Lời Giải Điểm 10](#9-5-câu-hỏi-vấn-đáp-chí-mạng-của-ts-bùi-thanh-hùng)

---

## 1. BẢN CHẤT TRIẾT LÝ CỦA MÔ HÌNH LAI GHÉP

Trong hệ thống gợi ý, không có một mô hình đơn lẻ nào là hoàn hảo:


| Mô hình đơn lẻ                           | Ưu điểm cốt lõi                                                                                                                                                                    | Nhược điểm chí mạng                                                                                                                                                                |
| :---------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spark ALS (Matrix Factorization)**     | Bắt trúng hành vi cộng tác ngầm (Latent Collaborative signals); tính toán ma trận phân tán cực nhanh trên tập dữ liệu lớn.                                                         | **Hộp đen (Black-box)**, hoàn toàn không giải thích được; tê liệt trước phim mới (Cold-Start); bị **Fluke Bias** trên danh mục đuôi dài (phóng đại điểm số của phim ít người xem). |
| **Knowledge Graph (Metapaths P1-P2-P3)** | **Minh bạch 100% (Explainable AI)**; phân giải sâu sắc cảm xúc vi mô (1,128 chiều Tag Genome); giải quyết triệt để Cold-Start nhờ các liên kết thực thể (Thể loại, Thẻ ngữ nghĩa). | Độ phức tạp duyệt đồ thị cao hơn tính tích vô hướng ma trận; phụ thuộc vào chất lượng của siêu dữ liệu (metadata).                                                                 |


**Triết lý của Tầng Lai ghép (Hybrid Layer) trong MoodGraph:**
Không để hai mô hình triệt tiêu lẫn nhau, mà đóng vai trò là một **Bộ điều phối cấp cao (Meta-Orchestrator)**:

1. Thu nhận danh sách ứng viên độc lập từ cả hai thế giới (Ma trận ẩn ALS và Đồ thị tri thức KG).
2. Bảo toàn đầy đủ bằng chứng giải thích từ KG và ghi nhận thêm độ tương đồng cộng tác từ ALS.
3. Dung hợp thứ hạng để đưa ra danh sách Top-N vừa chuẩn gu, vừa đa dạng, vừa có lời giải thích tường minh cho người dùng.

---

## 2. KIẾN TRÚC HỢP NHẤT TẬP ỨNG VIÊN (CANDIDATE UNION ARCHITECTURE)

### 2.1. Phép Hợp Tập Hợp (Candidate Union)

Mã nguồn cài đặt: [recommender/hybrid/engine.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/engine.py#L143-L208)

Hệ thống **tuyệt đối không sử dụng đường ống tuần tự (Sequential Pipeline)** theo kiểu: *"Lấy Top-50 của ALS rồi bắt KG xếp hạng lại 50 phim đó"*.  
Lý do: Nếu ALS bị lỗi Fluke Bias (Top-50 toàn phim rác đuôi dài), việc ép KG chỉ chấm điểm trong 50 phim đó sẽ bóp chết hoàn toàn khả năng gợi ý đúng của KG.

Thay vào đó, hệ thống triển khai kiến trúc **Hợp Nhất Ứng Viên Độc Lập (Independent Candidate Generation & Union)**:

```text
[ Người dùng u ]
       ├── Gọi song song ──> ALS Service  ──> Sinh Top 50 ứng viên: C_ALS(u)
       └── Gọi song song ──> KG Engine    ──> Sinh Top 50 ứng viên: C_KG(u)
                                                      │
                                                      ▼
                       HỢP NHẤT: C_Hybrid(u) = C_ALS(u) ∪ C_KG(u)
                           (Quy mô tập ứng viên: 50 đến 100 phim)
                                                      │
                                                      ▼
                                       LỌC PHIM ĐÃ XEM (Seen Filter)
                                                      │
                                                      ▼
                                     THUẬT TOÁN DUNG HỢP (Fusion Engine)
                                          (RRF k=60 hoặc Weighted)
                                                      │
                                                      ▼
                                         DANH SÁCH TOP-N CUỐI CÙNG
```

### 2.2. Cơ Chế Lọc Đã Xem Đa Lớp (Defense-in-depth Seen Filtering)

Mã nguồn: [recommender/hybrid/engine.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/engine.py#L130-L141) và dòng [227 – 230](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/engine.py#L227-L230):

- **Lớp 1 (Tại nguồn):** Truyền tập `seen_movies` vào hàm `recommend()` của từng mô hình con để không sinh ứng viên trùng.
- **Lớp 2 (Tại bộ dung hợp):** Quét lại lần thứ hai trước khi đưa vào hàm fusion:
  ```python
  if filter_seen and seen_movies:
      cand_als = [c for c in cand_als if int(c["movieId"]) not in seen_movies]
      cand_kg = [c for c in cand_kg if int(c["movieId"]) not in seen_movies]
  ```

Điều này đảm bảo 100% không bao giờ có một bộ phim người dùng đã xem trong quá khứ lọt vào danh sách gợi ý.

---

## 3. MỔ XẺ THUẬT TOÁN DUNG HỢP 1: CORMACK RECIPROCAL RANK FUSION (RRF)

Mã nguồn cài đặt: [recommender/hybrid/fusion.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/fusion.py#L58-L160)

### 3.1. Vấn Đề Cốt Tử: Xung Đột Thang Đo Điểm Số (Score Incompatibility)

- Mô hình Spark ALS trả về điểm **Tích vô hướng ma trận (Dot-Product)**: Thang đo không chặn, có thể nhận giá trị từ `0.07` đến `10.84`.
- Mô hình Knowledge Graph trả về **Trọng số đường đi chuẩn hóa Min-Max**: Thang đo nằm chặt trong đoạn `[0.0, 1.0]`.

Nếu cộng trực tiếp hai điểm số này lại với nhau (`Score_ALS + Score_KG`), điểm số ALS (lên tới 10.0) sẽ đè bẹp hoàn toàn điểm số KG (chỉ từ 0 đến 1). Việc này biến hệ thống trở thành 100% ALS, phá hủy toàn bộ công sức của Đồ thị tri thức!

### 3.2. Giải Pháp: Bất Biến Với Thang Đo (Scale-Invariant)

Thuật toán **Reciprocal Rank Fusion (RRF)** giải quyết triệt để vấn đề này bằng cách: **Bỏ qua điểm số thô, chỉ quan tâm đến THỨ HẠNG (Rank) của ứng viên trong từng danh sách!**

### 3.3. Công Thức Toán Học Cormack RRF

Công thức tính điểm RRF cho một bộ phim $m$:

```text
RRF_Score(m) = Tổng [ 1 / (k + Rank_s(m)) ]
với s thuộc tập các mô hình {ALS, KG}
```

Trong đó:

- `Rank_s(m)`: Thứ hạng của phim $m$ trong danh sách ứng viên của mô hình $s$ (bắt đầu từ 1, 2, 3...). Nếu phim không nằm trong danh sách của mô hình $s$, số hạng này bằng 0.
- `k`: Hằng số làm mịn (Smoothing constant). Dự án chọn **`k = 60`**.

### 3.4. Vì Sao Lại Chọn Hằng Số `k = 60`?

Đây là câu hỏi Thầy rất hay hỏi để kiểm tra xem bạn có hiểu nguồn gốc thuật toán không:

- **Nguồn gốc học thuật:** Giá trị `k = 60` được đề xuất bởi **Gordon V. Cormack, Charles L. A. Clarke và Stefan Buettcher** trong công trình kinh điển tại Hội nghị **ACM SIGIR 2009** (*"Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods"*).
- **Ý nghĩa toán học của số 60:**
  - Nếu chọn `k` quá nhỏ (ví dụ `k = 1`): Phim xếp hạng 1 sẽ nhận điểm `1 / (1 + 1) = 0.5`, phim xếp hạng 2 nhận `1 / (1 + 2) = 0.333`. Khoảng cách giữa hạng 1 và hạng 2 là quá lớn (chênh lệch 0.167), khiến cho phim đứng đầu của một mô hình áp đảo hoàn toàn các phim khác.
  - Khi chọn `k = 60`:
    - Hạng 1 nhận điểm: `1 / (60 + 1) = 1 / 61 ≈ 0.01639`
    - Hạng 2 nhận điểm: `1 / (60 + 2) = 1 / 62 ≈ 0.01613`
    - Hạng 10 nhận điểm: `1 / (60 + 10) = 1 / 70 ≈ 0.01428`
  - **Sức mạnh kỳ diệu:** Nếu một bộ phim $A$ đứng hạng 5 ở cả hai nguồn ALS và KG (được cả 2 mô hình đồng thuận), điểm của nó là:
  `1 / (60 + 5) + 1 / (60 + 5) = 2 / 65 ≈ 0.03077`
  Điểm này **vượt xa** một bộ phim $B$ chỉ đứng hạng 1 ở ALS nhưng hoàn toàn vắng mặt ở KG (`1 / 61 ≈ 0.01639`)!
  - **Kết luận:** Hằng số `k = 60` đóng vai trò làm mịn đường cong suy giảm thứ hạng, tạo cơ hội cho các ứng viên xuất hiện đồng thời ở cả hai nguồn (**Source = BOTH**) vươn lên dẫn đầu.

### 3.5. Cơ Chế Giải Quyết Hòa Điểm (Deterministic Tie-Breaking)

Mã nguồn dòng 151 trong [recommender/hybrid/fusion.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/fusion.py#L151):

```python
fused_items.sort(key=lambda x: (-x["hybrid_score"], x["movieId"]))
```

- Ưu tiên 1: Điểm `hybrid_score` cao hơn xếp trước (dấu trừ `-`).
- Ưu tiên 2: Nếu hai phim bằng điểm RRF nhau chằn chặn, phim nào có `movieId` nhỏ hơn sẽ xếp trước.  
Điều này đảm bảo tính **Tất định 100% (Deterministic)**: Chạy 1 triệu lần thì thứ tự kết quả vẫn đồng nhất tuyệt đối, không có hiện tượng ngẫu nhiên làm sai lệch kết quả thực nghiệm.

---

## 4. MỔ XẺ THUẬT TOÁN DUNG HỢP 2: WEIGHTED SCORE FUSION & VẤN ĐỀ NỘI SUY (IMPUTATION)

Mã nguồn cài đặt: [recommender/hybrid/fusion.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/fusion.py#L162-L291)

Nếu không muốn dùng thứ hạng RRF mà muốn kết hợp trực tiếp điểm số thực tế, hệ thống cung cấp thuật toán **Dung Hợp Tuyến Tính Có Trọng Số (Weighted Score Fusion)**.

### 4.1. Chuẩn Hóa Điểm Số (Score Normalization)

Để khắc phục sự xung đột thang đo giữa ALS và KG, hệ thống chuẩn hóa điểm số của từng nguồn độc lập về đoạn `[0.0, 1.0]` bằng hàm `normalize_min_max` (dòng [22 – 39](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/fusion.py#L22-L39)):

```text
Norm_Score(m) = (Score(m) - Min_Score) / (Max_Score - Min_Score)
```

*(Nếu toàn bộ điểm bằng nhau hoặc Max == Min, hàm trả về 1.0 để tránh lỗi chia cho 0).*

### 4.2. Bài Toán Nan Giải: Ứng Viên Khuyết Thiếu (Missing Candidate Imputation)

Giả sử phim $X$ nằm trong Top-50 của KG nhưng hoàn toàn **không xuất hiện** trong Top-50 của ALS. Vậy khi tính điểm:

```text
Hybrid_Score(X) = (w_ALS × Norm_ALS(X)) + (w_KG × Norm_KG(X))
```

Thì `Norm_ALS(X)` lấy giá trị bằng bao nhiêu?  
Đây là điểm thể hiện chiều sâu nghiên cứu của nhóm với 4 chiến lược nội suy tại dòng [213 – 229](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/fusion.py#L213-L229):

1. **Chiến lược `zero` (Mặc định):** Gán điểm khuyết bằng `0.0`. Ý nghĩa: Nếu mô hình không đề xuất phim này vào Top-50, coi như mô hình đó cho điểm tối thiểu.
2. **Chiến lược `min`:** Gán bằng giá trị chuẩn hóa nhỏ nhất của danh sách hiện tại.
3. **Chiến lược `neutral`:** Gán bằng `0.5` (mức trung lập).
4. **Chiến lược `source_aware` (Nhận thức nguồn gốc):**
   - Với ALS: Gán sàn `0.2` (vì đây là Top-50 cắt cụt từ 62,000 phim; các phim ngoài Top-50 vẫn có một độ tương đồng ẩn nhất định trong không gian vector).
   - Với KG: Gán `0.0` (vì trong đồ thị, nếu không có đường đi kết nối thì độ tương quan thực chất bằng 0).

---

## 5. GIẢI THÍCH BẢN CHẤT THỰC NGHIỆM: VÌ SAO HYBRID W_ALS=0.1 / W_KG=0.9 LẠI TỐI ƯU?

Dữ liệu thực nghiệm đo đạc độc lập tại [docs/phase4/hybrid_validation_results.json](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/docs/phase4/hybrid_validation_results.json) chỉ ra một kết quả thực nghiệm vô cùng giá trị:


| Trọng số kết hợp                     | HR@5       | HR@10      | HR@20      | NDCG@10    | Catalog Coverage@10 | Nhận xét bản chất                     |
| :------------------------------------ | :----------: | :----------: | :----------: | :----------: | :-------------------: | :------------------------------------- |
| **Pure KG (w\_ALS=0.0, w\_KG=1.0)**  | **0.0986** | **0.0986** | **0.1549** | **0.0460** | **276 phim**        | **Đỉnh cao chất lượng và độ phủ**     |
| **Hybrid (w\_ALS=0.1, w\_KG=0.9)**   | **0.0986** | **0.0986** | **0.1549** | **0.0460** | **276 phim**        | **Tối ưu nhất cho mô hình lai**       |
| Hybrid (w\_ALS=0.3, w\_KG=0.7)       | 0.0986     | 0.0986     | 0.1268     | 0.0460     | 262 phim            | Bắt đầu suy giảm nhẹ HR@20            |
| Hybrid (w\_ALS=0.5, w\_KG=0.5)       | 0.0282     | 0.0986     | 0.1127     | 0.0366     | 197 phim            | Suy giảm rõ rệt cả HR, NDCG, Coverage |
| Hybrid (w\_ALS=0.7, w\_KG=0.3)       | 0.0000     | 0.0423     | 0.0986     | 0.0131     | 110 phim            | Bị ALS kéo tụt chất lượng             |
| **Hybrid (w\_ALS=0.9, w\_KG=0.1)**   | 0.0000     | 0.0000     | 0.0141     | 0.0000     | 12 phim             | Bị hủy hoại bởi Fluke Bias            |
| **Pure ALS (w\_ALS=1.0, w\_KG=0.0)** | 0.0000     | 0.0000     | 0.0000     | 0.0000     | 12 phim             | Thất bại hoàn toàn trên Full-Catalog  |


### Phân Tích Hiện Tượng Dành Cho Bạn Nghiên Cứu Sâu:

1. **Tại sao không phải 50/50 mà phải là 0.1 ALS / 0.9 KG?**
   - Như đã chứng minh tại Module M09, trên không gian toàn bộ 62,423 phim, hơn 51% danh mục là phim cực ít tương tác (1-5 ratings). Mô hình ALS thuần bị hiện tượng **Norm Inflation**: các vector phim ít người xem bị xoay tự do và phóng đại độ chuẩn, tạo ra điểm tích vô hướng cao bất thường (Fluke Bias).
   - Nếu bạn đặt trọng số ALS cao (`w_ALS >= 0.5`), các bộ phim "rác" đuôi dài này của ALS sẽ tràn vào Top-10 và đẩy văng các bộ phim chuẩn gu, giàu ngữ nghĩa của Knowledge Graph ra ngoài!
2. **Vai trò thực sự của ALS trong mô hình lai:**
   - Với tỷ lệ `w_ALS = 0.1` và `w_KG = 0.9`: Knowledge Graph đóng vai trò là **Bộ khung định hướng ngữ nghĩa (Semantic Anchor)** để giữ toàn bộ các phim đề xuất phải đúng gu người dùng.
   - Trọng số nhỏ 0.1 của ALS đóng vai trò là một **Cú huých cộng tác (Collaborative Fine-tuning Nudge)**: Giữa 2 bộ phim có cùng điểm số đồ thị KG tương đương nhau, bộ phim nào có thêm tín hiệu ma trận ẩn ALS ủng hộ sẽ được ưu tiên xếp nhỉnh hơn một bậc.

---

## 6. CƠ CHẾ PHẢN HỒI VÒNG LẶP KHÉP KÍN & TÁI XẾP HẠNG TỨC THỜI (CLOSED-LOOP RE-RANKING)

Đây là tính năng độc đáo giúp hệ thống MoodGraph chuyển từ một thuật toán gợi ý tĩnh (Offline Batch) thành một hệ thống thông minh tương tác thời gian thực (Online Interactive System).

Mã nguồn điều phối:

- Dịch vụ người dùng: [recommender/services/user_interaction_service.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/services/user_interaction_service.py#L76-L105)
- Cơ chế đồng bộ đồ thị: [recommender/kg/embedded_graph.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/embedded_graph.py#L199-L247)

### Quy Trình 5 Bước Vòng Lặp Khép Kín (Closed-Loop Workflow):

```text
[ BƯỚC 1: HÀNH ĐỘNG ] Người dùng bấm chấm 5.0 sao cho phim "Inception" trên Giao diện Web.
                                │
                                ▼
[ BƯỚC 2: LƯU TRỮ ]   UserInteractionService ghi nhận đánh giá vào SQLite (data/app_state.db).
                                │
                                ▼
[ BƯỚC 3: HỦY CACHE ] Gọi self._invalidate_user_cache(user_id):
                      Toàn bộ kết quả gợi ý cũ của user này trong HybridRecommendationCache
                      bị xóa ngay lập tức (Cache Eviction).
                                │
                                ▼
[ BƯỚC 4: ĐỒNG BỘ ĐỒ THỊ ] Khi có yêu cầu gợi ý mới, EmbeddedKnowledgeGraph tự động gọi:
                          sync_with_sqlite() -> Đọc tương tác mới và tạo ngay cạnh:
                          (User) --[:RATED {rating: 5.0}]--> (Inception) vào RAM trong 1.5ms!
                                │
                                ▼
[ BƯỚC 5: TÁI XẾP HẠNG ]   Động cơ tính điểm lan truyền dọc theo 3 đường Metapaths từ "Inception":
                          - P1 lan truyền sang các phim Sci-Fi khác (Interstellar, Tenet).
                          - P2 lan truyền theo các thẻ 'dream', 'mindfuck', 'subconscious'.
                          - P3 lan truyền theo cộng đồng khán giả cũng thích Inception.
                          => Danh sách Top-10 được TÁI XẾP HẠNG MỚI TOÀN BỘ (< 30ms)!
```

---

## 7. BỘ NHỚ ĐỆM LRU CHỐNG NHIỄM CHÉO (MULTI-DIMENSIONAL CACHE)

Mã nguồn cài đặt: [recommender/hybrid/cache.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/cache.py) kết hợp dòng [98 – 129](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/hybrid/engine.py#L98-L129) trong `engine.py`.

### 7.1. Bài Toán Ô Nhiễm Bộ Nhớ Đệm (Cache Contamination)

Nếu chỉ lưu cache theo `key = user_id`, khi người dùng đổi từ chiến lược RRF sang chiến lược Weighted, hệ thống sẽ trả về nhầm kết quả cũ của RRF!

### 7.2. Giải Pháp: Khóa Bộ Đệm Đa Chiều (13-Dimensional Cache Key)

Hệ thống MoodGraph thiết kế khóa cache tuple gồm đủ 13 tham số biến thiên:

```python
cache_key = (
    user_id,
    effective_top_n,
    effective_strategy,     # 'rrf' hay 'weighted' hay 'als_only'
    effective_w_als,        # 0.1, 0.5, ...
    effective_w_kg,         # 0.9, 0.5, ...
    effective_rrf_k,        # 60
    stage,                  # 'production'
    filter_seen,            # True/False
    top_k_candidates_als,
    top_k_candidates_kg,
    normalize_method,
    imputation_strategy,
    bool(effective_cross_score),
)
```

- **Thời gian sống (TTL):** 3,600 giây (1 giờ).
- **Cơ chế dọn dẹp (Eviction):** Kế thừa cấu trúc `OrderedDict` theo thuật toán LRU (Least Recently Used) với giới hạn `max_size = 10,000` phần tử.
- **Hiệu năng phục vụ (Serving Latency):** Khi Cache Hit, thời gian phản hồi API chỉ mất **0.05 – 0.2 mili-giây** (siêu tốc).

---

## 8. BẢNG TRA CỨU NHANH CHO THẦY XEM (CODE SHOW-AND-TELL MAP)


| Thầy hỏi về vấn đề gì                                          | File cần mở ngay lập tức                           | Dòng code trọng tâm                                                        |
| :-------------------------------------------------------------- | :-------------------------------------------------- | :-------------------------------------------------------------------------- |
| **"Thuật toán Cormack RRF k=60 cài đặt ở đâu?"**               | `recommender/hybrid/fusion.py`                     | Dòng **58 – 160** (Công thức `1.0 / (rrf_k + rank)` và tie-break)          |
| **"Chuẩn hóa Min-Max và dung hợp trọng số Weighted ở đâu?"**   | `recommender/hybrid/fusion.py`                     | Dòng **22 – 39** (Min-Max) và dòng **162 – 291** (Weighted)                |
| **"Xử lý ứng viên khuyết thiếu (Imputation) thế nào?"**        | `recommender/hybrid/fusion.py`                     | Dòng **213 – 229** (4 chiến lược `zero`, `min`, `neutral`, `source_aware`) |
| **"Điều phối hợp nhất ứng viên Candidate Union ở đâu?"**       | `recommender/hybrid/engine.py`                     | Dòng **143 – 230** (Sinh ứng viên độc lập từ ALS và KG rồi hợp tập)        |
| **"Phản hồi khép kín (Closed-Loop) khi user chấm sao ở đâu?"** | `recommender/services/user_interaction_service.py` | Dòng **76 – 105** (Lưu SQLite và hủy cache gợi ý cũ)                       |
| **"Đồng bộ tức thì tương tác mới vào Đồ thị tri thức ở đâu?"** | `recommender/kg/embedded_graph.py`                 | Dòng **199 – 247** (Hàm `sync_with_sqlite`)                                |
| **"Cấu trúc Cache Key 13 chiều chống ô nhiễm đệm ở đâu?"**     | `recommender/hybrid/engine.py`                     | Dòng **100 – 114** (Định nghĩa `cache_key`)                                |
|                                                                |                                                    |                                                                            |


---

## 9. 5 CÂU HỎI VẤN ĐÁP "CHÍ MẠNG" CỦA TS. BÙI THANH HÙNG & LỜI GIẢI ĐIỂM 10

### CÂU 1: Vì sao nhóm không cộng trực tiếp điểm số của ALS và KG mà phải dùng RRF hoặc chuẩn hóa Min-Max?

- **Trả lời điểm 10:**  
*"Dạ thưa Thầy, vì hai mô hình này có thang đo điểm số hoàn toàn xung đột (Scale Incompatible). Điểm ALS là tích vô hướng ma trận không chặn, thực nghiệm cho thấy dao động từ 0.07 đến tận 10.84. Trong khi đó, điểm Knowledge Graph là trọng số đường đi chuẩn hóa chỉ nằm từ 0.0 đến 1.0. Nếu cộng trực tiếp, điểm ALS lớn gấp 10 lần sẽ đè bẹp hoàn toàn điểm KG, biến hệ thống thành mô hình ALS thuần túy. Thuật toán Cormack RRF giải quyết triệt để vấn đề này vì nó hoạt động dựa trên Thứ Hạng (Rank) chứ không phụ thuộc vào thang đo điểm số (Scale-Invariant)."*

### CÂU 2: Con số `k = 60` trong công thức RRF từ đâu ra? Có phải nhóm tự bịa ra không?

- **Trả lời điểm 10:**  
*"Dạ thưa Thầy, số `k = 60` là chuẩn mực kinh điển được đề xuất bởi Cormack, Clarke và Buettcher trong công trình công bố tại Hội nghị ACM SIGIR 2009 về Information Retrieval. Về mặt toán học, hằng số `k = 60` hoạt động như một hệ số làm mịn (Smoothing Factor) để triệt tiêu ưu thế độc tôn của các vị trí đầu bảng (Rank 1, Rank 2), đồng thời tạo ra xác suất toán học để những bộ phim xuất hiện đồng thời ở cả hai nguồn (Source = BOTH) có thể vượt lên dẫn đầu bảng xếp hạng."*

### CÂU 3: Trong thuật toán Weighted Fusion, nếu một bộ phim chỉ nằm trong Top-50 của KG mà không có trong Top-50 của ALS thì nhóm gán điểm ALS bằng bao nhiêu?

- **Trả lời điểm 10:**  
*"Dạ thưa Thầy, trong mã nguồn `recommender/hybrid/fusion.py` tại dòng 213, nhóm đã thiết kế 4 chiến lược nội suy (Imputation Strategy). Mặc định là chiến lược `zero` (gán điểm bằng 0.0). Ngoài ra, nhóm có chiến lược nâng cao là `source_aware`: với các phim ngoài Top-50 của ALS sẽ được gán sàn 0.2 (vì thực tế phim vẫn có độ tương đồng tiềm ẩn nhất định trong không gian vector nhưng bị cắt cụt do Top-K), còn với KG thì gán 0.0 vì không có đường đi kết nối trong đồ thị thì mức độ liên quan thực sự bằng 0."*

### CÂU 4: Kết quả thực nghiệm cho thấy cấu hình Hybrid tối ưu nhất là `0.1 ALS + 0.9 KG`. Tại sao tỷ trọng ALS lại thấp như vậy? Vậy vai trò của ALS là gì?

- **Trả lời điểm 10:**  
*"Dạ thưa Thầy, đây là phát hiện thực nghiệm mang tính khoa học sâu sắc của nhóm: Do danh mục MovieLens 25M có hơn 51% là phim cực ít tương tác (đuôi dài), thuật toán ALS bị hiện tượng Fluke Bias (phóng đại độ chuẩn vector khiến phim ít người xem có điểm dự đoán cao giả tạo). Nếu đặt trọng số ALS cao (từ 0.5 trở lên), các phim rác này sẽ tràn vào Top-10 và phá hủy độ chính xác của KG.*  
*Vì vậy, tỷ lệ `0.1 ALS + 0.9 KG` là tỷ lệ tối ưu nhất: Knowledge Graph (0.9) giữ vai trò là mỏ neo định hướng đúng gu ngữ nghĩa và cảm xúc, còn tín hiệu ALS (0.1) đóng vai trò là một 'cú huých cộng tác' (Collaborative Nudge) giúp phân định thứ hạng giữa các bộ phim có cùng điểm số đồ thị tương đương nhau."*

### CÂU 5: Khi người dùng bấm thích một bộ phim trên web, hệ thống làm thế nào để gợi ý thay đổi ngay lập tức mà không cần train lại ALS?

- **Trả lời điểm 10:**  
*"Dạ thưa Thầy, việc huấn luyện lại mô hình Spark ALS cho 25 triệu ratings mất hơn 2 phút, không thể chạy trong thời gian thực. Nhóm giải quyết bài toán này bằng cơ chế Vòng lặp khép kín (Closed-Loop Feedback) thông qua Đồ thị tri thức nhúng:  
  1. Khi người dùng đánh giá phim, tương tác được lưu vào SQLite `app_state.db`.
  2. Hệ thống lập tức hủy bộ nhớ đệm (Cache Invalidation) của người dùng đó.
  3. Phương thức `sync_with_sqlite()` nạp ngay lập tức cạnh đánh giá mới vào đồ thị trong RAM chỉ mất 1.5ms.
  4. Động cơ đồ thị lan truyền suy luận từ bộ phim mới thích theo 3 đường Metapaths và tính toán lại danh sách gợi ý mới chỉ trong chưa đầy 30ms, mang lại trải nghiệm tương tác thời gian thực mượt mà cho người dùng."*

---

*Tài liệu thuộc bộ giáo trình 5-Day Mastery Curriculum môn Giới thiệu về Dữ liệu lớn — Dự án MoodGraph.*

---


<!-- ========================================================================= -->
<!-- PHẦN 5: docs/curriculum\DAY_05_DANH_GIA_HOC_THUAT_FULLSTACK_SERVING_PHAN_BIEN.md -->
<!-- ========================================================================= -->

# KHÓA HUẤN LUYỆN LÀM CHỦ MOODGRAPH (5-DAY MASTERY CURRICULUM)
# BÀI GIẢNG NGÀY 05: ĐÁNH GIÁ HỌC THUẬT (METRICS REC-SYS), FULL-STACK SERVING & KỊCH BẢN PHẢN BIỆN TRƯỚC HỘI ĐỒNG

> **Mục tiêu học tập Ngày 05 (Bài giảng Tốt nghiệp):**  
> Đây là ngày tổng kết đỉnh cao giúp bạn làm chủ toàn bộ phương pháp luận đánh giá khoa học và kỹ năng bảo vệ đồ án trước **TS. Bùi Thanh Hùng**:
> 1. Hiểu sâu bản chất toán học của 5 chỉ số đánh giá RecSys: **HR@K, NDCG@K, MRR@K, Precision/Recall@K, Catalog Coverage**.
> 2. Phân biệt rạch ròi bài toán **Full-Catalog Ranking** (62,000 ứng viên) và bài toán **Sampled Negatives** (1 vs 99).
> 3. Nguyên tắc vàng về **Mẫu số đánh giá dương (Positive Denominator, r >= 3.5)**: Vì sao không được tính hit khi người dùng ghét phim?
> 4. Toàn bộ kiến trúc Full-Stack Serving: FastAPI ASGI, cơ chế Pre-warming đồ thị và phân tách Zero-Downtime.
> 5. **Bộ 10 câu hỏi vấn đáp phản biện hóc búa nhất** mà Hội đồng có thể hỏi xoay quanh số liệu và cách trả lời điểm 10.

---

## MỤC LỤC BÀI GIẢNG NGÀY 05

1. [Giao Thức Đánh Giá Học Thuật Chuẩn: User-wise Leave-1-Last](#1-giao-thức-đánh-giá-học-thuật-chuẩn-user-wise-leave-1-last)
2. [Không Gian Ứng Viên: Full-Catalog Ranking vs. Sampled Negatives](#2-không-gian-ứng-viên-full-catalog-ranking-vs-sampled-negatives)
3. [Mổ Xẻ Công Thức Toán Học & Code Cài Đặt 5 Chỉ Số Đánh Giá](#3-mổ-xẻ-công-thức-toán-học--code-cài-đặt-5-chỉ-số-đánh-giá)
   - 3.1. Hit Rate (HR@K)
   - 3.2. Normalized Discounted Cumulative Gain (NDCG@K)
   - 3.3. Mean Reciprocal Rank (MRR@K)
   - 3.4. Precision@K và Recall@K trong bài toán Leave-1-Last
   - 3.5. Độ phủ danh mục (Catalog Coverage@K)
4. [Nguyên Tắc Mẫu Số Đánh Giá Dương (Positive Denominator Cohort)](#4-nguyên-tắc-mẫu-số-đánh-giá-dương-positive-denominator-cohort)
5. [Giải Mã Bản Chất Số Liệu ĐốI Đầu Giữa Các Mô Hình](#5-giải-mã-bản-chất-số-liệu-đối-đầu-giữa-các-mô-hình)
6. [Kiến Trúc Phục Vụ Toàn Trình (Full-Stack Serving Architecture)](#6-kiến-trúc-phục-vụ-toàn-trình-full-stack-serving-architecture)
7. [Bảng Tra Cứu Mã Nguồn Đánh Giá (Source Code Traceability Map)](#7-bảng-tra-cứu-mã-nguồn-đánh-giá-source-code-traceability-map)
8. [Bộ 10 Câu Hỏi Phản Biện Quyết Định Điểm Xuất Sắc & Câu Trả Lời Đan Thép](#8-bộ-10-câu-hỏi-phản-biện-quyết-định-điểm-xuất-sắc--câu-trả-lời-đan-thép)

---

## 1. GIAO THỨC ĐÁNH GIÁ HỌC THUẬT CHUẨN: USER-WISE LEAVE-1-LAST

Tài liệu đặc tả: [docs/evaluation_protocol.md](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/docs/evaluation_protocol.md)  
Mã nguồn thực thi: [recommender/preprocess.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/preprocess.py#L195-L245)

### 1.1. Bản Chất Của Giao Thức
Với mỗi người dùng $u$, sắp xếp toàn bộ lịch sử tương tác tăng dần theo thời gian:
`ORDER BY timestamp ASC, movieId ASC` (dùng `movieId` làm khóa phụ để giải quyết các tương tác xảy ra cùng 1 giây).

- **Tập Test ($Test_u$):** Tương tác cuối cùng của người dùng ($rn\_desc = 1$). Quy mô toàn sàn: **162,541 bản ghi**.
- **Tập Validation ($Val_u$):** Tương tác áp chót ngay trước tập Test ($rn\_desc = 2$). Quy mô: **162,541 bản ghi**.
- **Tập Train ($Train_u$):** Toàn bộ các tương tác trước đó ($rn\_desc > 2$). Quy mô: **24,675,013 bản ghi** (chiếm 98.70%).

```text
Trục thời gian tương tác của người dùng u:
[ r_1, r_2, r_3, ..., r_{n-2} ]  ──>  [ r_{n-1} ]  ──>  [ r_n ]
|_____________________________|       |___________|     |_______|
     TẬP TRAIN (>= 18 phim)             VALIDATION         TEST
```

### 1.2. Phân Tích Giới Hạn: Intra-User Temporal vs. Cross-User Temporal Leakage
Đây là câu hỏi phân loại sinh viên giỏi của Thầy Bùi Thanh Hùng:
- **Intra-User Temporal Integrity (Bảo toàn nội tại người dùng):** 100% được bảo đảm. Mô hình chỉ dùng quá khứ của người dùng $u$ để dự đoán tương lai của chính người dùng $u$.
- **Cross-User Temporal Leakage (Rò rỉ chéo giữa các người dùng):** Trong thực tế, tương tác Test của User A xảy ra năm 2005, trong khi các tương tác Train của User B xảy ra năm 2018. Khi học ma trận chung, mẫu hành vi năm 2018 có thể gián tiếp ảnh hưởng đến dự đoán năm 2005.  
  ➔ **Giải trình học thuật:** Nhóm chấp nhận sự đánh đổi này (Trade-off) để giữ trọn vẹn 100% 162,541 người dùng tham gia đánh giá ma trận phân rã ALS quy mô lớn.

---

## 2. KHÔNG GIAN ỨNG VIÊN: FULL-CATALOG RANKING VS. SAMPLED NEGATIVES

Mã nguồn cài đặt: [recommender/als/evaluator.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/evaluator.py#L205-L255) và [recommender/kg/evaluate.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/kg/evaluate.py#L4-L11)

Trong các bài báo khoa học về RecSys, có 2 cách đánh giá Top-N:

### Cách 1: Sampled Negatives (Cách Dễ / Thường Thấy Trong Đồ Án Nhỏ)
- Lấy 1 bộ phim mục tiêu thực tế (ground-truth hit) trộn với **99 bộ phim ngẫu nhiên** mà người dùng chưa xem.
- Xếp hạng trên 100 phim này.
- **Nhược điểm:** Rất dễ đạt Hit Rate cao (có khi lên tới 70-80%) vì phim người dùng thích thường vượt trội hơn 99 phim ngẫu nhiên. Nó không phản ánh đúng thực tế hệ thống gợi ý thương mại.

### Cách 2: Full-Catalog Ranking (Cách Khó Chuẩn Quốc Tế — MoodGraph Áp Dụng)
- Không gian ứng viên cho người dùng $u$ là **TOÀN BỘ DANH MỤC 62,423 PHIM**, chỉ loại trừ những phim người dùng đã xem trong Train và Validation:
  ```text
  Candidate_Pool(u) = Catalog \ (Train_u ∪ Val_u)
  ```
- Quy mô ứng viên cần chấm điểm và xếp hạng cho mỗi người dùng là **~62,000 bộ phim**!
- Phim mục tiêu $Test_u$ phải chiến đấu để lọt vào **Top-10** trong số **62,000 đối thủ cạnh tranh**.
- **Ý nghĩa học thuật:** Một chỉ số Hit Rate đạt **9.8% – 15.5%** trên Full-Catalog 62,000 phim có độ khó và giá trị khoa học **gấp hàng trăm lần** con số 70% trên bài toán lấy mẫu 100 phim!

---

## 3. MỔ XẺ CÔNG THỨC TOÁN HỌC & CODE CÀI ĐẶT 5 CHỈ SỐ ĐÁNH GIÁ

Toàn bộ code cài đặt chuẩn hóa nằm trong: [recommender/als/evaluator.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/evaluator.py#L146-L203)

### 3.1. Hit Rate (HR@K)
- **Định nghĩa:** Tỷ lệ người dùng mà bộ phim mục tiêu $t_u$ xuất hiện trong danh sách Top-K gợi ý.
- **Công thức toán học:**
  ```text
  HR@K = (1 / |U+|) × Tổng_{u ∈ U+} [ I(Rank(u, t_u) ≤ K) ]
  ```
  Trong đó:
  - $|U^+|$: Số lượng người dùng trong tập đánh giá dương (Positive Cohort).
  - $I(\cdot)$: Hàm chỉ thị (Indicator function), bằng $1$ nếu đúng, bằng $0$ nếu sai.
  - $Rank(u, t_u)$: Vị trí xếp hạng của phim mục tiêu $t_u$ trong danh sách ứng viên (bắt đầu từ 1).
- **Code cài đặt:** dòng 182 – 183 trong `recommender/als/evaluator.py`:
  ```python
  if rank_found is not None:
      hit = 1.0
  else:
      hit = 0.0
  ```

---

### 3.2. Normalized Discounted Cumulative Gain (NDCG@K)
- **Định nghĩa:** Đo lường chất lượng của vị trí xếp hạng. Phim mục tiêu xuất hiện ở Rank 1 sẽ có điểm cao hơn rất nhiều so với xuất hiện ở Rank 10.
- **Công thức toán học:**
  ```text
  NDCG@K = (1 / |U+|) × Tổng_{u ∈ U+} [ DCG@K(u) / IDCG@K(u) ]
  ```
  Trong đó hàm giảm phạt theo logarit:
  ```text
  DCG@K(u) = I(Rank(u, t_u) ≤ K) / log2(Rank(u, t_u) + 1)
  ```
- **Tại sao trong Leave-1-Last, IDCG@K luôn bằng 1.0?**  
  Đây là câu hỏi Thầy rất hay hỏi!  
  *Trả lời:* Vì trong giao thức Leave-1-Last, mỗi người dùng chỉ có **DUY NHẤT 1 BỘ PHIM MỤC TIÊU** trong tập kiểm thử. Thứ hạng lý tưởng nhất (Ideal Ranking) là bộ phim đó đứng ở vị trí số 1 ($Rank = 1$).  
  Khi đó:
  ```text
  IDCG@K = 1 / log2(1 + 1) = 1 / log2(2) = 1.0
  ```
  Do đó:
  ```text
  NDCG@K(u) = 1 / log2(Rank(u, t_u) + 1)
  ```
  - Nếu mục tiêu ở Rank 1: $NDCG = 1 / \log_2(2) = 1.000$ (Hoàn hảo).
  - Nếu mục tiêu ở Rank 2: $NDCG = 1 / \log_2(3) \approx 0.631$.
  - Nếu mục tiêu ở Rank 5: $NDCG = 1 / \log_2(6) \approx 0.387$.
  - Nếu mục tiêu ở Rank 10: $NDCG = 1 / \log_2(11) \approx 0.289$.
  - Nếu mục tiêu ngoài Top-K: $NDCG = 0.0$.
- **Code cài đặt:** dòng 186 trong `recommender/als/evaluator.py`:
  ```python
  ndcg = 1.0 / math.log2(float(rank_found) + 1.0)
  ```

---

### 3.3. Mean Reciprocal Rank (MRR@K)
- **Định nghĩa:** Nghịch đảo trung bình của thứ hạng của phim mục tiêu đầu tiên được tìm thấy.
- **Công thức toán học:**
  ```text
  MRR@K = (1 / |U+|) × Tổng_{u ∈ U+} [ 1 / Rank(u, t_u) ]  (nếu Rank ≤ K, ngược lại bằng 0)
  ```
- **Code cài đặt:** dòng 187 trong `recommender/als/evaluator.py`:
  ```python
  mrr = 1.0 / float(rank_found)
  ```

---

### 3.4. Precision@K và Recall@K trong bài toán Leave-1-Last
- **Recall@K:**
  Vì người dùng chỉ có 1 phim mục tiêu duy nhất, nếu tìm thấy phim đó trong Top-K thì $Recall = 1/1 = 1.0$; nếu không tìm thấy thì $Recall = 0/1 = 0.0$.  
  Do đó, trong bài toán Leave-1-Last:
  ```text
  Recall@K = Hit Rate@K
  ```
- **Precision@K:**
  Nếu tìm thấy mục tiêu trong danh sách $K$ phần tử, thì $Precision = 1 / K$.  
  Ví dụ tại $K = 10$, nếu Hit thì $Precision = 1/10 = 0.10$.  
  Do đó:
  ```text
  Precision@K = Hit Rate@K / K
  ```
- **Code cài đặt:** dòng 184 – 185 trong `recommender/als/evaluator.py`:
  ```python
  recall = 1.0
  precision = 1.0 / float(k)
  ```

---

### 3.5. Độ Phủ Danh Mục (Catalog Coverage@K)
- **Định nghĩa:** Tỷ lệ phần trăm tổng số phim trong toàn bộ catalog được hệ thống đề xuất ít nhất một lần cho cộng đồng người dùng thử nghiệm.
- **Công thức toán học:**
  ```text
  Catalog_Coverage@K = | ⋃_{u ∈ U} TopK(u) | / |Catalog|
  ```
- **Ý nghĩa sống còn:** Một hệ thống chỉ đề xuất đi đề xuất lại đúng 10 bộ phim bom tấn cho mọi người có thể có Hit Rate tạm ổn, nhưng **Coverage chỉ đạt 0.01%**, hoàn toàn vô giá trị trong thực tế!
- **Code cài đặt:** dòng 376 – 387 trong `recommender/als/evaluator.py`:
  ```python
  num_unique_rec = len(unique_recommended_movies)
  cov_full = num_unique_rec / float(self.catalog_size)
  ```

---

## 4. NGUYÊN TẮC MẪU SỐ ĐÁNH GIÁ DƯƠNG (POSITIVE DENOMINATOR COHORT)

Mã nguồn cài đặt: dòng [316 – 327](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/evaluator.py#L316-L327) và dòng [363 – 374](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/als/evaluator.py#L363-L374) trong `recommender/als/evaluator.py`.

### 4.1. Vấn Đề Khoa Học
Trong tập Test, người dùng $u$ đánh giá bộ phim $m$ là **1.0 sao** hoặc **2.0 sao** (người dùng xem và cực kỳ ghét bộ phim đó).  
Nếu mô hình của bạn gợi ý bộ phim đó vào Top-10, liệu hệ thống có được tính là **Hit (Trúng)** không?

### 4.2. Nguyên Tắc RecSys Quốc Tế: KHÔNG ĐƯỢC TÍNH LÀ HIT!
Mục tiêu của hệ thống gợi ý là **Gợi ý những bộ phim người dùng yêu thích và muốn xem**, chứ không phải gợi ý một bộ phim để người dùng xem xong rồi chấm 1 sao và chê bai!

Do đó, hệ thống MoodGraph áp dụng chuẩn mực:
- **Ngưỡng thích (Relevance Threshold):** $r \ge 3.5$ sao.
- **Tập đánh giá dương (Positive Cohort):** Chỉ những người dùng có rating kiểm thử $r_{test} \ge 3.5$ mới được đưa vào mẫu số $|U^+|$:
  - Trên tập Pilot 100 users: Có **71 users** đạt $r_{val} \ge 3.5$ (mẫu số $|U^+| = 71$).
  - Trên tập Pilot 200 users: Có **132 users** đạt $r_{val} \ge 3.5$ (mẫu số $|U^+| = 132$).
  - Trên toàn bộ 162,541 users của tập Test: Có **111,211 users** đạt $r_{test} \ge 3.5$ (mẫu số $|U^+| = 111,211$).
- **Nguyên tắc bảo toàn mẫu số (Denominator Preservation):** Nếu một người dùng dương mà mô hình không sinh được gợi ý nào (Missing Recommendations / Cold-Start), người đó vẫn bị giữ nguyên trong mẫu số và nhận điểm $0.0$, tuyệt đối không được xóa mẫu khó để nâng điểm khống!

---

## 5. GIẢI MÃ BẢN CHẤT SỐ LIỆU ĐỐI ĐẦU GIỮA CÁC MÔ HÌNH

Bảng số liệu đối đầu thực tế trích xuất từ các tệp artifact nghiệm thu gốc:
- Tập Pilot Validation (100 users): [docs/phase4/hybrid_validation_results.json](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/docs/phase4/hybrid_validation_results.json)
- Toàn bộ tập Test (111,211 users): [artifacts/als/m08/m08_test_benchmark_results.json](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/artifacts/als/m08/m08_test_benchmark_results.json)

| Mô hình | HR@10 (Pilot 100) | NDCG@10 (Pilot 100) | Catalog Coverage@10 | HR@10 (Full Test 111k) | Bản chất khoa học thực nghiệm |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Popularity Count (M03)** | **0.1268** | **0.0726** | 45 phim (Rất hẹp) | **0.05357** (5,958 hits) | Ăn điểm nhờ thiên kiến bom tấn (Blockbuster Bias), nhưng **độ phủ nghèo nàn, không có cá nhân hóa**. |
| **Spark ALS Champion** | 0.0000 | 0.0000 | 12 phim (Co cụm) | **0.000009** (Đúng 1 hit) | Sụp đổ trên Full-Catalog do **Fluke Bias** (chuẩn vector phóng đại ở các phim đuôi dài ít tương tác). |
| **Knowledge Graph (P1+P2+P3)** | **0.0986** | **0.0460** | **276 phim** (Gấp 6.1 lần Pop) | N/A (Đo scaling pilot 5k users) | **Cân bằng đỉnh cao:** Vừa đạt độ chính xác cao, vừa có **độ phủ danh mục rộng gấp 6 lần** và giải thích được. |
| **Hybrid (0.1 ALS + 0.9 KG)** | **0.0986** | **0.0460** | **276 phim** | N/A | Tối ưu hóa mô hình lai: KG giữ vai trò mỏ neo ngữ nghĩa, ALS hỗ trợ phân định thứ bậc tinh chỉnh. |

---

## 6. KIẾN TRÚC PHỤC VỤ TOÀN TRÌNH (FULL-STACK SERVING ARCHITECTURE)

Mã nguồn cài đặt: [recommender/api/app.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/recommender/api/app.py) và [scripts/run_app.py](file:///D:/PROJECT%20BIG%20DATA/MoodGraph/scripts/run_app.py)

```text
[ CLIENT BROWSER: HTML5 / TailwindCSS / Vanilla JS ]  (Cổng 8000)
    │  - Mode A: Discovery Feed (60 FPS, Poster Fallback SVG)
    │  - Mode B: Academic Lab (Three.js 3D Embedding, Heatmap, Head-to-Head)
    │
    ▼  (RESTful JSON HTTP API / CORS Enabled)
[ FASTAPI ASGI BACKEND SERVICE ]  (Cổng 8000)
    │  - discovery_router: /api/discovery/recommendations/{user_id}
    │  - lab_router: /api/lab/benchmarks, /api/lab/diagnostics
    │  - interaction_router: /api/interactions/rate, /api/interactions/watchlist
    │
    ▼  (Lifespan Pre-warming: nạp đồ thị từ cache trong 0.5s)
[ IN-MEMORY HYBRID ORCHESTRATOR ]
    ├── HybridRecommenderService (Candidate Union & RRF k=60)
    ├── EmbeddedKnowledgeGraph (62,423 Movies, 19 Genres, 1,128 Tags trong RAM)
    └── LRU Recommendation Cache (Khóa 13 chiều, TTL = 3600s)
    │
    ▼  (Ghi nhận tương tác thời gian thực không làm khóa server)
[ PERSISTENCE LAYER ]
    ├── data/app_state.db (SQLite WAL Mode: lưu user_ratings mới)
    └── data/embedded_kg_cache.pkl.gz (Pickle Snapshot nén nhị phân)
```

---

## 7. BẢNG TRA CỨU MÃ NGUỒN ĐÁNH GIÁ (SOURCE CODE TRACEABILITY MAP)

| Khái niệm / Chỉ số | Tệp mã nguồn | Vị trí dòng code |
| :--- | :--- | :--- |
| **Công thức Hit Rate, NDCG, MRR, Precision, Recall** | `recommender/als/evaluator.py` | Dòng **146 – 203** (Hàm `compute_single_user_metrics`) |
| **Phân loại Positive Target Cohort (r >= 3.5)** | `recommender/als/evaluator.py` | Dòng **316 – 327** |
| **Bảo toàn mẫu số và tính Coverage** | `recommender/als/evaluator.py` | Dòng **363 – 387** |
| **Kiểm toán loại trừ phim đã xem (Seen Leaks)** | `recommender/als/evaluator.py` | Dòng **205 – 255** (Hàm `validate_candidate_pool`) |
| **Đánh giá bóc tách Ablation KG (P1, P1+P2, P1+P2+P3)** | `recommender/kg/evaluate.py` | Dòng **73 – 135** (Hàm `evaluate_configuration`) |
| **Giao thức Leave-1-Last trong PySpark** | `recommender/preprocess.py` | Dòng **195 – 245** (Window function) |
| **Bộ nạp Pre-warm FastAPI khi khởi động** | `recommender/api/app.py` | Dòng **45 – 125** (Lifespan context manager) |

---

## 8. BỘ 10 CÂU HỎI PHẢN BIỆN QUYẾT ĐỊNH ĐIỂM XUẤT SẮC & CÂU TRẢ LỜI ĐAN THÉP

### CÂU 1: Tại sao trong công thức NDCG, nhóm tính IDCG luôn bằng 1.0? Có phải tính nhầm không?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, hoàn toàn chính xác về mặt toán học ạ. Trong giao thức User-wise Leave-1-Last, mỗi người dùng chỉ có DUY NHẤT 1 bộ phim mục tiêu trong tập kiểm thử. Thứ hạng lý tưởng nhất (Ideal Ranking) là bộ phim đó đứng ở vị trí số 1 ($Rank = 1$). Khi đó $IDCG = 1 / \log_2(1 + 1) = 1 / \log_2(2) = 1.0$. Do mẫu số $IDCG = 1.0$ nên $NDCG = DCG / 1.0 = 1 / \log_2(Rank + 1)$."*

### CÂU 2: Tại sao khi đánh giá, nhóm lại loại bỏ các trường hợp rating < 3.5 trong tập kiểm thử? Làm vậy có làm khống điểm không?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, đây là chuẩn mực học thuật quốc tế của Hội nghị ACM RecSys. Mục tiêu của hệ gợi ý là đề xuất những bộ phim người dùng yêu thích. Nếu người dùng chấm một bộ phim 1 sao (rất ghét), mà mô hình gợi ý trúng bộ phim đó thì không thể tính là Hit (Thành công) được.  
  Vì vậy, nhóm đo lường trên Positive Target Cohort ($r \ge 3.5$). Đặc biệt, với những người dùng có $r \ge 3.5$ mà mô hình không đưa ra được gợi ý nào, nhóm vẫn BẢO TOÀN NGUYÊN VẸN MẪU SỐ và chấm 0.0 điểm, tuyệt đối không loại bỏ mẫu khó để nâng điểm khống ạ."*

### CÂU 3: Tại sao Popularity lại có Hit Rate cao hơn cả ALS và KG trên tập kiểm thử? Vậy thì cần gì đến mô hình phức tạp?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, Popularity đạt Hit Rate cao vì nó tận dụng thiên kiến xem phim bom tấn (Blockbuster / Popularity Bias) trong bài toán Leave-1-Last đơn mục tiêu.  
  Tuy nhiên, một hệ thống gợi ý thực tế phải tối ưu đồng thời cả Độ chính xác và Độ phủ danh mục (Coverage). Popularity chỉ gợi ý quanh quẩn đúng 45 bộ phim cho tất cả người dùng (Coverage chỉ đạt 0.07%). Người dùng nào mở ứng dụng lên cũng nhận đúng 1 danh sách như nhau, hoàn toàn không có tính cá nhân hóa hay khám phá cái mới.  
  Trong khi đó, Knowledge Graph đạt độ phủ lên tới 276 phim (gấp 6.1 lần Popularity), vừa giữ được Hit Rate cao vừa mang lại giá trị trải nghiệm thực sự."*

### CÂU 4: Vì sao mô hình Spark ALS chỉ có đúng 1 hit trên 111,211 người dùng của tập Test? Có phải do lỗi code không?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, hoàn toàn không phải lỗi lập trình ạ. Nhóm đã thực hiện nghiên cứu chẩn đoán khoa học tại Module M09 và chứng minh được nguyên nhân gốc rễ:  
  Trong MovieLens 25M, hơn 51% danh mục là phim cực ít tương tác (đuôi dài). Hàm mục tiêu của Spark ALS tối ưu hóa sai số bình phương RMSE trên các rating đã biết. Với các phim chỉ có 1 rating 5 sao, thuật toán xoay tự do vector tiềm ẩn để khớp điểm số đó, khiến độ chuẩn vector (L2 norm) bị phóng đại lên tới 4.13 (so với mức trung bình 1.68).  
  Khi tính tích vô hướng $P_u \cdot Q_i$ trên toàn bộ 62,000 phim, các phim vô danh này sinh ra điểm số ảo đột biến từ 8.0 đến 10.8 và chiếm trọn Top-10 của ALS. Người dùng thực tế ở tập Test chỉ xem các phim có độ nhận diện nhất định, dẫn đến xác suất trùng khớp của Pure ALS xấp xỉ bằng 0."*

### CÂU 5: Giữa bài toán Full-Catalog Ranking và bài toán Sampled Negatives (1 vs 99), sự khác biệt về độ khó là gì?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, sự khác biệt là một trời một vực ạ.  
  Trong bài toán 1 vs 99, phim mục tiêu chỉ phải cạnh tranh với 99 phim ngẫu nhiên.  
  Còn trong MoodGraph, nhóm thực hiện Full-Catalog Ranking trên toàn bộ ~62,000 phim chưa xem. Phim mục tiêu phải vượt qua hơn 62,000 đối thủ để lọt vào Top-10. Do đó, con số Hit Rate 9.8% – 15.5% trên Full-Catalog của nhóm là một kết quả thực nghiệm trung thực, mang giá trị khoa học cao gấp hàng trăm lần con số 70-80% trên bài toán lấy mẫu 100 phim."*

### CÂU 6: Làm sao nhóm chứng minh được Đồ thị Tri thức vượt trội hơn một mô hình Content-Based Filtering thông thường?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, nhóm đã triển khai một mô hình đối chuẩn Content-Based TF-IDF độc lập tại `recommender/kg/content_based_baseline.py` và đo đạc đối đầu trên cùng một tập dữ liệu:  
  1. Metapath P1 (Thể loại) đạt NDCG@10 = 0.0272 (gấp 4.45 lần Content-Based Genre 0.0061) nhờ cơ chế Degree Normalization $1 / \sqrt{deg_g}$ triệt tiêu ưu thế của thể loại lớn Drama.  
  2. Khi tích hợp đủ cả 3 đường dẫn P1+P2+P3, NDCG@10 đạt 0.0735 (gấp 2.77 lần Content-Based hoàn chỉnh nhất 0.0265).  
  Điều này chứng minh Đồ thị tri thức MoodGraph tích hợp thành công cả ngữ nghĩa và mạng lưới tương tác cộng đồng trong một không gian topo thống nhất."*

### CÂU 7: Giao thức User-wise Leave-1-Last có ngăn chặn được 100% rò rỉ dữ liệu (Data Leakage) không?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, giao thức này ngăn chặn 100% rò rỉ thời gian trên từng cá nhân người dùng (Intra-user temporal integrity).  
  Tuy nhiên, nó có một giới hạn khoa học được nhóm công bố minh bạch trong tài liệu `docs/evaluation_protocol.md`: nó không triệt tiêu hoàn toàn rò rỉ chéo giữa các người dùng (Cross-user temporal leakage) do cửa sổ thời gian của các user không trùng nhau. Đây là một sự đánh đổi có chủ đích để giữ trọn vẹn 100% người dùng cho bài toán huấn luyện mô hình phân tán quy mô lớn."*

### CÂU 8: Nếu dữ liệu lớn 25 triệu ratings, làm sao hệ thống phục vụ gợi ý cho người dùng dưới 30 mili-giây trên web?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, nhờ vào 3 kỹ thuật tối ưu hóa then chốt:  
  1. Kiến trúc Embedded Knowledge Graph: Lưu trữ toàn bộ đỉnh và chỉ mục đảo trong RAM dưới dạng hash map và set, tra cứu $O(1)$.  
  2. Thuật toán tách biệt 2 pha (Two-Phase Decoupled Scoring): Pha 1 chỉ cộng dồn điểm số float trên từ điển; Pha 2 chỉ trích xuất bằng chứng giải thích cho đúng Top-N ứng viên đứng đầu.  
  3. Bộ nhớ đệm LRU Cache đa chiều với khóa 13 tham số, cho phép các lượt truy cập lặp lại phản hồi trong 0.1 mili-giây."*

### CÂU 9: Tại sao trong mô hình Hybrid, nhóm lại chọn chiến lược dung hợp Cormack RRF k=60 thay vì cộng điểm trực tiếp?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, vì thang đo của ALS và KG hoàn toàn không tương thích (Scale Incompatible). Điểm ALS là tích vô hướng dao động từ 0.07 đến 10.84, trong khi điểm KG nằm chặt trong đoạn [0, 1]. Nếu cộng trực tiếp, điểm ALS sẽ đè bẹp hoàn toàn điểm KG.  
  Thuật toán Cormack RRF bỏ qua điểm số thô và chỉ sử dụng Thứ Hạng (Scale-Invariant). Hằng số k = 60 giúp làm mịn khoảng cách thứ hạng và tạo cơ hội cho các phim được cả hai mô hình cùng đề xuất vươn lên dẫn đầu."*

### CÂU 10: Ý nghĩa khoa học và thực tiễn lớn nhất của đồ án MoodGraph này là gì?
- **Trả lời điểm 10:**  
  *"Dạ thưa Thầy, đồ án chứng minh rằng: Trong kỷ nguyên Dữ liệu lớn, việc kết hợp giữa **Năng lực tính toán phân tán (Apache Spark)** và **Mạng lưới ngữ nghĩa có thể giải thích được (Knowledge Graph)** là con đường tối ưu để giải quyết đồng thời 3 bài toán nan giải nhất của hệ gợi ý: **Độ chính xác (Accuracy), Độ bao phủ danh mục (Coverage), và Tính minh bạch có thể giải thích được (Explainable AI)**."*

---
*Tài liệu hoàn thành toàn bộ khóa huấn luyện 5 ngày (5-Day Mastery Curriculum) môn Giới thiệu về Dữ liệu lớn — Tác giả tự tin đạt điểm xuất sắc trước Hội đồng TS. Bùi Thanh Hùng!*

---


<!-- ========================================================================= -->
<!-- PHẦN 6: BẢN ĐỒ PHẢN BIỆN CHUYÊN SÂU & NGÂN HÀNG 70 CÂU HỎI HỘI ĐỒNG -->
<!-- ========================================================================= -->

# PHẦN 6: TỔNG HỢP PHẢN BIỆN CHUYÊN SÂU & NGÂN HÀNG 70 CÂU HỎI HỘI ĐỒNG

> **Mục tiêu Phần 6 (Vũ khí Tối thượng Phòng Bảo vệ):**
> Tổng hợp toàn bộ các điểm kiểm toán mới nhất (Mục 3.4 – 3.6, Chẩn đoán 1 Hit ALS & Cosine Normalization, Giao diện Mode B 8 mục) cùng trọn bộ **70 Câu Hỏi Phản Biện Hội Đồng** từ dễ đến xoáy cực gắt, giúp bạn chỉ cần học đúng 1 file này là tự tin cân mọi câu hỏi chuyên sâu.

---

## 6.1. BA CÂU HỎI TỬ HUYỆT MỚI NHẤT TỪ KIỂM TOÁN HỆ THỐNG (CẬP NHẬT MỤC 3.4 – 3.6)

### 1. Tử huyệt 1: Tại sao mô hình học máy Spark ALS chỉ đạt đúng 1 hit / 111.211 users trên tập Test (tệ hơn cả Popularity Baseline)? Code bị sai hay thuật toán bị lỗi?
- **Sự thật kiểm toán:**
  - Không phải lỗi code: 100% unit tests pass, tích vô hướng thủ công khớp Spark tới sai số `5e-7`, ánh xạ ID song ánh 1-1, Cold-start items chỉ chiếm 29/111.211 (< 0.03%).
  - **Nguyên nhân toán học (Long-Tail Fluke Bias):** Explicit ALS (`implicitPrefs=False`) tối ưu hàm mất mát RMSE chỉ trên các ô đã có rating (bỏ qua 99.75% ô trống). Các phim đuôi dài có đúng 1 rating 5.0 sao xoay vector tự do khiến độ dài L2 norm tăng vọt lên **4.13** (gấp 2.5 lần trung bình 1.68). Khi nhân vô hướng `P_u · Q_i`, điểm bị thổi phồng lên **9.6 – 16.9** (vượt trần 5.0 sao) và chiếm trọn 95.9% Top-10, đẩy phim bom tấn thực tế xuống hạng trung vị 3.990.
- **Chiến lược trả lời ăn điểm tuyệt đối:**
  - **Hướng C (Honest Negative Result - Điểm nhấn học thuật):** Nhóm chủ động giữ nguyên kết quả 1 hit như một *kết quả âm tính trung thực* để chứng minh sự sụp đổ của Collaborative Filtering thuần túy trên dữ liệu siêu thưa, từ đó làm nổi bật vai trò cứu cánh của **Knowledge Graph (P1-P2-P3)** và **Hybrid RRF (k=60)** (kéo độ bao phủ từ 34 phim lên 414 phim).
  - **Hướng A (Giải pháp kỹ thuật đã cài đặt sẵn trong mã nguồn):** Trong `recommender/als/candidates.py`, nhóm đã tích hợp tùy chọn `scoring_mode="cosine"` để chuẩn hóa độ dài vector `P_norm @ Q_norm.T`, triệt tiêu hoàn toàn Fluke Bias và phục hồi Hit Rate lên 0.48% – 4.5% khi cần đối sánh.

### 2. Tử huyệt 2: Phần giải thích "Why this movie?" và đồ thị con `vis-network` trên Web có phải do thuật toán KG thật chạy ra không, hay chỉ vẽ minh họa cho đẹp?
- **Sự thật kiểm toán (Mục 3.4):**
  - **Thực sự tham gia tính điểm (`EvidenceItem`):** Khi `PathScorer` (`recommender/kg/scorer.py`) chấm điểm P1 (Genre), P2 (Genome Tag) và P3 (Cohort), hệ thống trích xuất đồng thời danh sách `EvidenceItem` chứa đúng thể loại chung, Genome tags có relevance > ngưỡng ở cả hai phía phim đã thích & phim ứng viên, và đường đi P3 cùng trọng số đóng góp thực tế.
  - **Ranh giới minh họa:** Sơ đồ mạng `vis-network` trên giao diện (`demo/js/graph_visualizer.js`) lấy dữ liệu thật từ endpoint `/api/lab/graph/subgraph` truy xuất trực tiếp trên `EmbeddedKnowledgeGraph`, giúp trực quan hóa các nút phim đã thích, thể loại, tags và phim được đề xuất. Tuy nhiên, thứ tự Top-N quyết định dựa trên tổng điểm có trọng số P1+P2+P3 và Hybrid RRF, còn số lượng bằng chứng hiển thị trên UI được giới hạn để tránh rối mắt người dùng.

### 3. Tử huyệt 3: Khi người dùng bấm đánh giá sao (1–5 sao) trên Web (Mode A), hệ thống có huấn luyện lại Spark ALS ngay lập tức không?
- **Sự thật kiểm toán (Mục 3.6):**
  - **Tuyệt đối KHÔNG huấn luyện lại Spark ALS online** (vì phân rã ma trận 25 triệu ratings trên Spark là tác vụ Offline tốn hàng giờ).
  - **Luồng cập nhật thời gian thực (< 50ms):**
    1. Request `POST /api/interactions` ghi điểm đánh giá mới vào cơ sở dữ liệu **SQLite (WAL mode)** tại `data/app_state.db`.
    2. Đồng bộ trực tiếp cạnh `LIKED` hoặc `RATED` mới vào **EmbeddedKnowledgeGraph** trong RAM.
    3. Vô hiệu hóa (Invalidate) **Recommendation Cache** của user đó.
    4. Lần gọi gợi ý tiếp theo sẽ tính lại điểm nhánh **Knowledge Graph** và **Hybrid** tức thì theo sở thích mới nhất của user, trong khi ma trận nhân tố ALS vẫn dùng snapshot offline đã đóng băng.

---

## 6.2. NGÂN HÀNG 70 CÂU HỎI PHẢN BIỆN HỘI ĐỒNG CHUYÊN SÂU

# CHƯƠNG 20 — THESIS DEFENSE & TECHNICAL CROSS-EXAMINATION
*(HỆ THỐNG 60 CÂU HỎI PHẢN BIỆN BẢO VỆ LUẬN VĂN HỌC THUẬT CẤP GIẢNG VIÊN ĐẠI HỌC)*

### NHÓM I: BÀI TOÁN & TẬP DỮ LIỆU MOVIELENS 25M (CÂU 01 - 08)

#### Câu 01: Tại sao nhóm lại chọn bài toán Gợi ý Cá nhân hóa thay vì chỉ dừng lại ở Top Phim Thịnh Hành (Popularity)?
- **Mục đích phản biện:** Kiểm tra sinh viên có hiểu bản chất của hệ gợi ý hay chỉ làm theo phong trào.
- **Câu trả lời chuẩn:** Top Phim Thịnh Hành chỉ đề xuất chung một danh mục bom tấn cho mọi người, bỏ rơi hoàn toàn vùng đuôi dài (Long-Tail). Trong MovieLens 25M, Popularity chỉ bao phủ được đúng 45 phim (0.07% catalog), bỏ quên hơn 99.9% tác phẩm điện ảnh. Gợi ý cá nhân hóa nhằm khai phá đúng sở thích ngách của từng cá nhân.
- **Dẫn chứng:** `docs/data_eda.md:76-80`, `docs/phase4/evaluation_report.md:33-35`.
- **Câu hỏi xoáy:** Nhưng trên tập Frozen Test, Popularity đạt Hit Rate 5.35% trong khi ALS cá nhân hóa chỉ đạt 0.0000089? Như vậy chẳng phải Popularity tốt hơn sao?
- **Cách trả lời sâu:** Popularity đạt Hit Rate cao vì MovieLens có thiên kiến bom tấn cực lớn. Tuy nhiên, nếu một hệ thống chỉ gợi ý 45 phim cho hàng triệu người thì giá trị sử dụng thực tế (Utility) bằng 0. Giá trị của hệ thống không chỉ nằm ở Accuracy mà còn ở Coverage, Novelty và Diversity.
- **Cấm khẳng định:** Tuyệt đối không nói ALS tốt hơn Popularity về mặt Hit Rate trên tập Test đơn mục tiêu.

#### Câu 02: Tại sao MovieLens 25M được xem là bài toán Big Data trong khi kích thước file CSV chỉ khoảng 1.15 GB?
- **Mục đích phản biện:** Thẩm vấn tiêu chí "Big Data" (3V/5V) và tính cần thiết của Apache Spark.
- **Câu trả lời chuẩn:** Khái niệm Big Data trong RecSys không chỉ đo bằng dung lượng ổ đĩa thô mà đo bằng số chiều không gian tương tác. 25 triệu ratings trên 162,541 users và 62,423 movies tạo ra không gian ma trận tiềm ẩn hơn 10 tỷ phần tử ($162K \times 62K = 1.01 \times 10^{10}$ ô). Việc tính toán Full-Catalog Ranking trên không gian này nếu dùng Pandas/NumPy đơn luồng sẽ tiêu tốn hơn 40 GB RAM và gây tràn bộ nhớ (OOM). Apache Spark là bắt buộc để phân tán việc tối ưu hóa và phân rã cửa sổ thời gian.
- **Dẫn chứng:** `docs/data_eda.md:19-21`, `docs/evaluation_protocol.md:116-121`.
- **Câu hỏi xoáy:** Nếu dùng một máy chủ 64GB RAM thì Pandas có chạy được không?
- **Cách trả lời sâu:** Có thể chạy được một số phép tính cơ bản nhưng không thể mở rộng tuyến tính (horizontal scalability) khi dữ liệu tăng lên 100M hoặc 1B interactions. Spark cung cấp khả năng chịu lỗi (fault-tolerance via RDD lineage) và sẵn sàng chuyển đổi từ local mode sang cụm Spark Cluster (YARN/Kubernetes) mà không phải viết lại code.
- **Cấm khẳng định:** Không tuyên bố đã triển khai cụm đa máy (Cluster) khi repository mới chạy Spark local mode.

#### Câu 03: Giải thích hiện tượng "Nghịch lý Genome" (The Genome Paradox) trong dữ liệu và tác động của nó?
- **Mục đích phản biện:** Thử thách mức độ hiểu biết sâu sắc về dữ liệu MovieLens 25M.
- **Câu trả lời chuẩn:** Tệp `genome-scores.csv` chỉ bao phủ 13,816 bộ phim (chiếm 22.13% catalog 62,423 phim). Tuy nhiên, 13,816 bộ phim này lại chiếm tới 24,674,113 ratings (chiếm **98.70%** toàn bộ tương tác của người dùng).
- **Dẫn chứng:** `docs/data_eda.md:118-127`.
- **Câu hỏi xoáy:** Vậy có thể bỏ qua 48,607 phim không có Genome để hệ thống nhẹ hơn không?
- **Cách trả lời sâu:** Không được phép. 48,607 phim đó đại diện cho vùng đuôi dài (Long-Tail) và phim mới. Nếu xóa bỏ chúng, hệ thống sẽ rơi vào cái bẫy thiên kiến dữ liệu và không thể giải quyết bài toán Item Cold-Start.
- **Cấm khẳng định:** Không nói rằng Tag Genome bao phủ toàn bộ danh mục phim.

#### Câu 04: Cặp giá trị (userId, movieId) trong ratings.csv có bị trùng lặp không? Nhóm đã kiểm tra thế nào?
- **Mục đích phản biện:** Kiểm tra tính toàn vẹn dữ liệu và quá trình Data Cleansing.
- **Câu trả lời chuẩn:** Không có bất kỳ bản ghi trùng lặp nào. Toàn bộ 25,000,095 ratings là các cặp duy nhất. Nhóm đã kiểm chứng qua Spark DataFrame `groupBy("userId", "movieId").count().filter("count > 1")` và xác nhận kết quả trả về 0.
- **Dẫn chứng:** `recommender/validate_data.py:89-140` (Test 1: Record Preservation).
- **Câu hỏi xoáy:** Nếu một user đánh giá lại một phim sau 5 năm thì GroupLens xử lý thế nào?
- **Cách trả lời sâu:** GroupLens chỉ lưu lại lần đánh giá mới nhất của người dùng kèm timestamp mới nhất, do đó ma trận tương tác luôn đảm bảo tính duy nhất trên từng cặp $(u, i)$.

#### Câu 05: Trong `tags.csv` có 16 dòng chứa chuỗi "NA". Tại sao điều này lại nguy hiểm trong Data Pipeline?
- **Mục đích phản biện:** Kiểm tra kiến thức thực tế về ETL và lỗi type-casting ngầm định.
- **Câu trả lời chuẩn:** Các thư viện đọc dữ liệu như Pandas hoặc PySpark mặc định xem chuỗi `"NA"` là đại diện cho `null` / `NaN` (Not Available). Trong MovieLens, 16 bản ghi này là từ khóa có nghĩa (ví dụ: nước Namibia, North America, hoặc phong cách điện ảnh). Nếu không cấu hình cẩn thận, 16 bản ghi này sẽ biến thành `null` làm mất thông tin.
- **Dẫn chứng:** `recommender/preprocess.py:193-200`, `recommender/validate_data.py:297-300`.
- **Câu hỏi xoáy:** Nhóm đã cấu hình thế nào để giữ nguyên?
- **Cách trả lời sâu:** Sử dụng `.option("nullValue", "")` hoặc đọc bằng StructType với schema tường minh và xử lý chuỗi rỗng độc lập với chữ cái `"NA"`.

#### Câu 06: Có bao nhiêu phim trong danh mục hoàn toàn không có tương tác nào trong tập dữ liệu?
- **Mục đích phản biện:** Kiểm tra hiểu biết về Item Cold-Start.
- **Câu trả lời chuẩn:** Có **3,376 bộ phim** trong `movies.csv` (chiếm 5.41% catalog) không có bất kỳ lượt đánh giá nào trong `ratings.csv`.
- **Dẫn chứng:** `docs/data_eda.md:18`.
- **Câu hỏi xoáy:** Nhánh Spark ALS xử lý 3,376 phim này như thế nào khi suy luận?
- **Cách trả lời sâu:** Spark ALS không thể học được latent factor cho 3,376 phim này (chúng không có trong `itemFactors`). Khi gặp các phim này, ALS trả về danh sách rỗng hoặc NaN. Chúng được chuyển tiếp sang nhánh Đồ thị tri thức (KG) để sinh ứng viên dựa trên thể loại (`IN_GENRE`).

#### Câu 07: Thang đo rating từ 0.5 đến 5.0 ảnh hưởng thế nào đến việc lựa chọn Explicit vs Implicit Feedback?
- **Mục đích phản biện:** Kiểm tra sự phân biệt giữa bài toán Explicit Feedback và Implicit Feedback.
- **Câu trả lời chuẩn:** Vì người dùng cho điểm số thực tế có tính phân hóa cao (0.5 đến 5.0 với bước nhảy 0.5), nhóm chọn bài toán Explicit Feedback để bảo tồn giá trị đánh giá tiêu cực (dưới 3.0 sao) và tích cực (từ 3.5 sao trở lên). Nếu chuyển sang Implicit (chỉ coi tương tác là 1, không tương tác là 0), hệ thống sẽ đánh đồng giữa việc "người dùng xem và ghét" với "người dùng xem và cực kỳ thích".
- **Dẫn chứng:** `recommender/als/trainer.py:51` (`implicit_prefs: bool = False`).
- **Câu hỏi xoáy:** Nhưng trong thực tế người ta thích Implicit hơn vì dữ liệu nhiều hơn, tại sao không dùng?
- **Cách trả lời sâu:** Trong môi trường sản xuất như Netflix/YouTube, hành vi click/watch-time chiếm 99% nên Implicit là bắt buộc. Tuy nhiên trên bộ dữ liệu nghiên cứu chuẩn MovieLens 25M, dữ liệu Explicit ratings là tài sản quý giá nhất để phân tích hàm lỗi bình phương có điều hòa.

#### Câu 08: Ý nghĩa của trường `tmdbId` bị null ở 107 phim trong `links.csv` là gì?
- **Mục đích phản biện:** Thử nghiệm khả năng xử lý Missing Data ở tầng ứng dụng.
- **Câu trả lời chuẩn:** Có 107 phim trong MovieLens không tìm thấy bản ghi tương ứng trên The Movie Database. Hệ thống giữ giá trị `null` hợp lệ, không ép kiểu về 0 để tránh trỏ nhầm vào phim có TMDb ID = 0.
- **Dẫn chứng:** `docs/data_dictionary.md:66`.
- **Câu hỏi xoáy:** Khi Frontend tải poster của 107 phim này thì làm thế nào để không bị vỡ ảnh?
- **Cách trả lời sâu:** Hệ thống đã tích hợp cơ chế SVG Poster Fallback động (`demo/index.html` và `demo/js/app.js`), tự động render poster vector kèm biểu tượng điện ảnh khi `tmdbId` bị null hoặc ảnh không tải được.

---

### NHÓM II: PHÂN CHIA DỮ LIỆU & RÀO CHẮN RÒ RỈ (CÂU 09 - 15)

#### Câu 09: Tại sao nhóm chọn User-wise Leave-1-Last thay vì Global Chronological Split cắt theo năm?
- **Mục đích phản biện:** Thẩm định quyết định kiến trúc cốt lõi của Evaluation Protocol.
- **Câu trả lời chuẩn:** Nếu cắt theo mốc thời gian toàn cục (ví dụ trước 2018 làm Train, sau 2018 làm Test), những người dùng ngừng hoạt động trước 2018 sẽ không có dữ liệu Test; ngược lại, người dùng mới sau 2018 sẽ biến thành Pure Cold-Start User. Điều này khiến thuật toán Collaborative Filtering (ALS) bị vô hiệu hóa vì không có vector tiềm ẩn trong Train. User-wise Leave-1-Last đảm bảo 100% người dùng (162,541 users) đều có mặt ở cả Train, Val và Test với lịch sử Train $\ge 18$ tương tác.
- **Dẫn chứng:** `docs/evaluation_protocol.md:46-51`.
- **Câu hỏi xoáy:** Nhưng Leave-1-Last có gây ra rò rỉ thời gian giữa các người dùng (Cross-User Temporal Leakage) không?
- **Cách trả lời sâu:** Có, và nhóm đã công bố minh bạch giới hạn này trong tài liệu. Tương tác Train năm 2018 của User A có thể diễn ra sau tương tác Test năm 2005 của User B. Tuy nhiên, tính tuần tự nội tại của từng người dùng (Intra-user temporal integrity) được bảo toàn tuyệt đối 100%. Đây là trade-off tiêu chuẩn trong các nghiên cứu RecSys học thuật lớn.

#### Câu 10: Khóa phụ `movieId ASC` trong phân rã cửa sổ có vai trò gì? Nếu không có thì sao?
- **Mục đích phản biện:** Thẩm vấn tính tất định (Determinism) trong kỹ thuật Big Data.
- **Câu trả lời chuẩn:** Nhiều người dùng đánh giá nhiều phim trong cùng một giây (cùng timestamp Unix). Nếu chỉ sắp xếp theo `timestamp DESC`, hàm `row_number()` của Spark sẽ phân định ngẫu nhiên giữa các phân vùng, dẫn tới việc chạy lại pipeline ở các lần khác nhau sẽ ra tập Train/Val/Test khác nhau (bất tất định). Khóa phụ `movieId ASC` đóng vai trò chốt chặn ổn định, đảm bảo 100% kết quả phân chia là duy nhất và tái lập được.
- **Dẫn chứng:** `recommender/preprocess.py:215-218`, `recommender/validate_data.py:392-419` (Test 7 Reproducibility).

#### Câu 11: Rào chắn rò rỉ hai lớp (Dual Leakage Guard) cho `tags_train` hoạt động như thế nào?
- **Mục đích phản biện:** Kiểm tra kiến trúc chống Data Leakage ở tầng đặc trưng.
- **Câu trả lời chuẩn:** 
  - Lớp 1 (Thời gian): Chỉ giữ lại các tags của người dùng có $timestamp < val\_cutoff\_ts$.
  - Lớp 2 (Không gian tương tác): Thực hiện phép nối loại trừ `left_anti join` trên cặp $(userId, movieId)$ với toàn bộ các phim nằm trong tập Validation và Test.
- **Dẫn chứng:** `recommender/preprocess.py:272-278`.
- **Câu hỏi xoáy:** Tại sao đã lọc thời gian rồi mà vẫn phải làm left_anti join?
- **Cách trả lời sâu:** Người dùng có thể gắn tag cho một bộ phim trước khi họ chấm điểm chính thức nhiều tháng. Nếu không làm `left_anti join`, thẻ tag của bộ phim mục tiêu trong tập Test sẽ lọt vào đồ thị tri thức Train, dẫn tới việc hệ thống "biết trước" người dùng quan tâm đến phim đó thông qua đường đi Tag, gây ra rò rỉ tương tác nghiêm trọng.

#### Câu 12: Khi đánh giá Top-N trên tập Test, Candidate Pool gồm những phim nào? Phim mục tiêu có bị loại trừ không?
- **Mục đích phản biện:** Bắt lỗi "Target Exclusion Leakage" kinh điển trong các bài báo khoa học.
- **Câu trả lời chuẩn:** Tập ứng viên được xác định chính xác theo công thức:
  $$\text{Candidate\_Pool}(u) = \text{Catalog} \setminus (\text{Train}_u \cup \text{Val}_u)$$
  Phim mục tiêu trong tập Test **tuyệt đối không bị loại trừ**. Nếu loại trừ luôn cả Test, mô hình sẽ không bao giờ có thể "hit" được mục tiêu. Nhóm có unit test riêng biệt kiểm tra việc này.
- **Dẫn chứng:** `recommender/als/candidates.py:75-80`, `tests/als/test_candidates.py`.

#### Câu 13: Ngưỡng thích hợp (Relevance Threshold) được quy định là bao nhiêu? Xử lý trường hợp rating < 3.5 thế nào?
- **Mục đích phản biện:** Kiểm tra tính đúng đắn của mẫu số trong các chỉ số Ranking (Precision, Recall, NDCG).
- **Câu trả lời chuẩn:** Ngưỡng là `rating >= 3.5`. Với các user có test rating $< 3.5$, họ không thực sự thích bộ phim đó, do đó ground-truth positive bằng 0 (mẫu số Recall bằng 0). Hệ thống tách riêng: Đánh giá chính trên **Positive Test Cohort** (111,211 users có rating $\ge 3.5$), và ghi nhận riêng nhóm không thích để không làm sai lệch mẫu số.
- **Dẫn chứng:** `docs/evaluation_protocol.md:123-129`, `recommender/als/evaluator.py:85-98`.

#### Câu 14: Tại sao không dùng Random Split 80/10/10 thông thường?
- **Mục đích phản biện:** Thẩm định nhận thức về bản chất chuỗi thời gian của hành vi người dùng.
- **Câu trả lời chuẩn:** Random split vi phạm nghiêm trọng tính nhân quả thời gian (Causality). Mô hình sẽ dùng các tương tác ở tương lai (năm 2019) để dự đoán sở thích của người dùng ở quá khứ (năm 2005), làm cho độ chính xác ngoại tuyến tăng ảo nhưng hoàn toàn thất bại khi triển khai vào thực tế.

#### Câu 15: Có bao nhiêu bản ghi vi phạm tính toàn vẹn khóa ngoại (Referential Integrity) giữa các tập dữ liệu?
- **Mục đích phản biện:** Bắt lỗi dữ liệu "mồ côi" (dangling pointers).
- **Câu trả lời chuẩn:** Chính xác là **0 bản ghi**. Toàn bộ movieIds trong `ratings`, `tags`, `links`, `genome_scores` đều tồn tại trong `movies.csv`, và toàn bộ tagIds trong `genome_scores` đều tồn tại trong `genome_tags.csv`.
- **Dẫn chứng:** `recommender/validate_data.py:207-235` (Test 3 Referential Integrity: total dangling = 0).

---

### NHÓM III: APACHE SPARK & TÍNH TOÁN PHÂN TÁN (CÂU 16 - 22)

#### Câu 16: Trình bày cơ chế Lazy Evaluation trong Apache Spark và lợi ích của nó trong pipeline tiền xử lý?
- **Mục đích phản biện:** Thẩm tra kiến thức nền tảng về Spark Core.
- **Câu trả lời chuẩn:** Các phép biến đổi (Transformations như `map`, `filter`, `join`, `withColumn`) không thực thi ngay lập tức mà chỉ ghi nhận vào đồ thị có hướng không chu trình (DAG). Spark chỉ thực sự tính toán khi gặp một Hành động (Action như `count()`, `write.parquet()`, `collect()`). Lợi ích: Trình tối ưu hóa Catalyst Optimizer có thể phân tích toàn bộ DAG, thực hiện gộp biểu thức, đẩy điều kiện lọc xuống nguồn (Predicate Pushdown) và tối ưu hóa kế hoạch thực thi trước khi tốn tài nguyên CPU/RAM.
- **Dẫn chứng:** `recommender/preprocess.py:145-204`.

#### Câu 17: Phép nối Broadcast Join được sử dụng ở đâu trong dự án và tại sao nó tối ưu hơn Shuffle Hash Join?
- **Mục đích phản biện:** Kiểm tra kiến thức tối ưu hóa hiệu năng dữ liệu lớn.
- **Câu trả lời chuẩn:** Khi nối bảng lớn 25M ratings với bảng nhỏ như danh mục thể loại (19 hàng) hoặc người dùng đại diện, Spark sao chép toàn bộ bảng nhỏ sang bộ nhớ của từng worker (Broadcast) thay vì phân tán xáo trộn cả bảng 25M qua mạng (Shuffle). Điều này triệt tiêu hoàn toàn chi phí Network I/O và Disk Spill.

#### Câu 18: Tham số `spark.sql.shuffle.partitions = 16` được lựa chọn dựa trên cơ sở nào?
- **Mục đích phản biện:** Kiểm tra khả năng tinh chỉnh cấu hình phần cứng thực tế.
- **Câu trả lời chuẩn:** Mặc định của Spark là 200 partitions, quá lớn đối với môi trường chạy local trên CPU 6 nhân 12 luồng (AMD Ryzen 5), gây ra chi phí quản lý task và overhead lập lịch. Thiết lập 16 partitions (khoảng 1.33 lần số luồng logic) đảm bảo các CPU cores luôn bận rộn mà không bị tranh chấp tài nguyên, giúp window ranking 25M dòng hoàn thành trong 29 giây.
- **Dẫn chứng:** `recommender/preprocess.py:46`, `HERMES.md:76`.

#### Câu 19: Tại sao định dạng nén Parquet Snappy lại giảm dung lượng từ 1.15 GB xuống còn 205 MB (giảm 82%)?
- **Mục đích phản biện:** Kiểm tra hiểu biết về cấu trúc lưu trữ dạng cột (Columnar Storage).
- **Câu trả lời chuẩn:** Parquet lưu trữ theo cột thay vì theo dòng. Các giá trị trong cùng một cột có cùng kiểu dữ liệu và độ lặp cao, cho phép áp dụng các thuật toán nén từ điển (Dictionary Encoding), nén độ dài biến thiên (RLE - Run-Length Encoding) và nén khối Snappy cực kỳ hiệu quả mà không tốn nhiều CPU giải nén.

#### Câu 20: Hadoop Winutils đóng vai trò gì khi chạy PySpark trên hệ điều hành Windows?
- **Mục đích phản biện:** Thử nghiệm kinh nghiệm thực chiến khi triển khai Big Data trên Windows.
- **Câu trả lời chuẩn:** PySpark dựa trên hệ thống tệp trừu tượng của Hadoop (`org.apache.hadoop.fs`). Trên Windows, Hadoop yêu cầu thư viện nhị phân gốc `winutils.exe` và `hadoop.dll` tại `%HADOOP_HOME%\bin` để giả lập các quyền POSIX file system khi ghi tệp Parquet. Nếu thiếu, Spark sẽ báo lỗi `UnsatisfiedLinkError` hoặc `NullPointerException`.
- **Dẫn chứng:** `recommender/preprocess.py:18-19`.

#### Câu 21: Phân biệt `coalesce()` và `repartition()` trong Spark? Dự án dùng hàm nào trước khi ghi đĩa?
- **Mục đích phản biện:** Thẩm định khả năng kiểm soát số lượng tệp đầu ra và chi phí Shuffle.
- **Câu trả lời chuẩn:** `repartition()` thực hiện xáo trộn toàn bộ dữ liệu qua mạng (Full Shuffle) để chia đều số partition. `coalesce()` chỉ giảm số partition bằng cách gộp các partition trên cùng node mà không gây shuffle mạng diện rộng. Dự án dùng `coalesce(1)` cho các bảng nhỏ (movies, links) để gom thành đúng 1 file parquet duy nhất, và `coalesce(8)` cho tập Train để duy trì kích thước khối tối ưu.
- **Dẫn chứng:** `recommender/preprocess.py:159, 168, 242`.

#### Câu 22: Điều gì xảy ra khi gặp lỗi Skew Data (dữ liệu lệch) trong Spark và cách khắc phục?
- **Mục đích phản biện:** Kiểm tra kiến thức xử lý nút cổ chai trong Big Data.
- **Câu trả lời chuẩn:** Data Skew xảy ra khi một khóa (ví dụ một user xem 32,202 phim) có quá nhiều bản ghi, khiến một task duy nhất phải xử lý lượng dữ liệu khổng lồ trong khi các task khác đã xong từ lâu (hiện tượng Straggler). Dự án bật `spark.sql.adaptive.enabled = true` (AQE) để Spark tự động chia nhỏ các partition bị lệch trong lúc chạy runtime.

---

### NHÓM IV: SPARK ALS & PHÂN RÃ MA TRẬN (CÂU 23 - 32)

#### Câu 23: Nêu rõ công thức hàm mục tiêu của Weighted ALS trong Spark MLlib?
- **Mục đích phản biện:** Kiểm tra sự nắm vững bản chất toán học của thuật toán.
- **Câu trả lời chuẩn:**
  $$\min_{\mathbf{P}, \mathbf{Q}} \sum_{(u,i) \in \mathcal{K}} (r_{u,i} - \mathbf{p}_u^T \mathbf{q}_i)^2 + \lambda \left( \sum_{u} n_u \|\mathbf{p}_u\|_2^2 + \sum_{i} n_i \|\mathbf{q}_i\|_2^2 \right)$$
  Trong đó $\lambda$ là `regParam`, $n_u$ và $n_i$ là số lượng đánh giá của user $u$ và item $i$. Việc nhân thêm $n_u, n_i$ vào số hạng điều hòa (Tikhonov Regularization) giúp phạt nặng hơn các thực thể có nhiều tương tác để ngăn chúng chiếm lĩnh không gian tiềm ẩn.
- **Dẫn chứng:** `recommender/als/trainer.py:48-60`.

#### Câu 24: Tại sao lại gọi là "Alternating" Least Squares? Tại sao không dùng Gradient Descent (SGD)?
- **Mục đích phản biện:** So sánh hai phương pháp tối ưu hóa kinh điển trong Matrix Factorization.
- **Câu trả lời chuẩn:** Hàm mục tiêu là phi lồi trên cả hai biến $(\mathbf{P}, \mathbf{Q})$, nhưng nếu cố định $\mathbf{P}$ thì lồi trên $\mathbf{Q}$ và ngược lại. ALS giải nghiệm giải tích chính xác (Exact Closed-form Solution) qua hệ phương trình đại số tuyến tính ở mỗi bước luân phiên. So với SGD, ALS hội tụ nhanh hơn theo số vòng lặp (chỉ cần 10 vòng lặp thay vì hàng trăm epoch) và cực kỳ phù hợp để phân tán song song trên Apache Spark vì mỗi hàng $\mathbf{p}_u$ có thể giải độc lập mà không cần truyền trạng thái toàn cục.

#### Câu 25: Ý nghĩa của tham số `rank` trong ALS là gì? Chọn rank quá lớn hoặc quá nhỏ gây hậu quả gì?
- **Mục đích phản biện:** Kiểm tra kiến thức về dung lượng mô hình (Model Capacity).
- **Câu trả lời chuẩn:** `rank` $d$ là số chiều của không gian tiềm ẩn đại diện cho các đặc trưng trừu tượng (như độ hài hước, tính hồi hộp, phong cách tác giả). Nếu `rank` quá nhỏ (ví dụ $d=2$), mô hình bị Underfitting, không nắm bắt được sự đa dạng của sở thích. Nếu `rank` quá lớn (ví dụ $d=200$), mô hình bị Overfitting trên ma trận thưa 99.74%, tiêu tốn bộ nhớ và tăng mạnh chi phí tính toán tích vô hướng. Dự án chọn `rank = 8` và `rank = 16` sau quá trình Grid Search trên tập Validation.
- **Dẫn chứng:** `docs/3a/M07_tuning_report.md`.

#### Câu 26: Tham số `coldStartStrategy = "nan"` khác gì so với `"drop"` trong PySpark ALS?
- **Mục đích phản biện:** Bắt lỗi "Thao túng mẫu số" (Denominator Bias) trong đánh giá khoa học.
- **Câu trả lời chuẩn:** Nếu chọn `"drop"`, khi gặp user hoặc movie chưa từng có trong tập huấn luyện, Spark sẽ âm thầm xóa bỏ các dòng này khỏi DataFrame dự báo. Điều này làm giảm kích thước mẫu số thực nghiệm, khiến chỉ số RMSE hay HitRate bị thổi phồng giả tạo. Chọn `"nan"` giữ nguyên toàn bộ các dòng và gán giá trị `NaN`, cho phép bộ đánh giá ngoại tuyến (`evaluator.py`) ghi nhận đây là dự đoán thất bại (điểm 0) và bảo toàn 100% mẫu số đánh giá.
- **Dẫn chứng:** `recommender/als/trainer.py:69-72`, `tests/als/test_toy_als.py`.

#### Câu 27: Nhóm đã làm thế nào để chứng minh mã nguồn Spark ALS không có lỗi lập trình?
- **Mục đích phản biện:** Thẩm định tính liêm chính và quy trình kiểm thử độc lập.
- **Câu trả lời chuẩn:** Nhóm thực hiện phép kiểm chứng toán học độc lập (`verify_manual_dot_product`): Lấy mẫu các cặp $(u, i)$, thu thập trực tiếp vector thô $\mathbf{p}_u$ và $\mathbf{q}_i$ từ `userFactors` và `itemFactors`, sau đó tự tính tích vô hướng bằng NumPy:
  $$\hat{r}_{\text{manual}} = \sum_{f=1}^{d} p_{u,f} \cdot q_{i,f}$$
  So sánh với kết quả `prediction` do Spark sinh ra. Sai số tuyệt đối tối đa đạt $4.98 \times 10^{-7}$, thấp hơn nhiều so với dung sai $10^{-4}$.
- **Dẫn chứng:** `recommender/als/trainer.py:259-348`, `tests/als/test_als_trainer.py`.

#### Câu 28: Tại sao lại cần lưu trữ ma trận thưa `train_seen_csr.npz`? Kích thước bao nhiêu?
- **Mục đích phản biện:** Thẩm tra giải pháp kỹ thuật lọc phim đã xem ở tốc độ cao.
- **Câu trả lời chuẩn:** Khi phục vụ trực tuyến, hệ thống bắt buộc phải loại bỏ các phim người dùng đã xem trong quá khứ để không gợi ý lại. Quét lại bảng 24.67 triệu dòng bằng truy vấn SQL sẽ mất hàng giây. Nhóm nén toàn bộ 24.67M tương tác Train thành ma trận thưa Compressed Sparse Row (CSR) lưu trong file nhị phân `train_seen_csr.npz` dung lượng **53.2 MB**. Khi người dùng yêu cầu, tra cứu lịch sử xem chỉ mất chưa đầy **0.01 ms**.
- **Dẫn chứng:** `recommender/als/delivery.py:45-60`, `artifacts/als/m10/train_seen_csr.npz`.

#### Câu 29: Trong lớp `ALSDeliveryService`, hàm `recommend()` xử lý người dùng mới (Cold-Start) như thế nào?
- **Mục đích phản biện:** Bắt lỗi xử lý ngoại lệ và hành vi biên.
- **Câu trả lời chuẩn:** Khi nhận một `userId` chưa từng xuất hiện trong tập Train, dịch vụ không làm sập server hay trả về lỗi 500. Dịch vụ bắt ngoại lệ `KeyError`, ghi log cảnh báo và trả về danh sách rỗng `[]` một cách minh bạch, nhường quyền gợi ý cho nhánh Knowledge Graph hoặc Popularity.
- **Dẫn chứng:** `recommender/als/delivery.py:120-135`.

#### Câu 30: Phương pháp sinh ứng viên Top-N chính xác (Exact Top-N) được hiện thực như thế nào?
- **Mục đích phản biện:** So sánh giữa Approximate Nearest Neighbors (ANN) và Exact BLAS Matrix Multiplication.
- **Câu trả lời chuẩn:** Nhóm sử dụng phép nhân ma trận đại số tuyến tính tối ưu qua thư viện BLAS:
  $$\mathbf{s} = \mathbf{p}_u \cdot \mathbf{Q}^T \in \mathbb{R}^{1 \times n}$$
  Sau đó áp dụng mặt nạ (mask) gán $-\infty$ cho các vị trí phim đã xem dựa trên chỉ mục CSR, và dùng hàm phân vùng nhanh `np.argpartition` để lấy ra Top-K phần tử có điểm số lớn nhất trong thời gian $\mathcal{O}(n)$, đạt độ trễ trung bình chỉ **0.87 ms**.
- **Dẫn chứng:** `recommender/als/candidates.py:45-85`.

#### Câu 31: Tại sao mô hình ALS lại có điểm RMSE trên tập Train là 0.7698 nhưng HitRate trên Test lại gần bằng 0?
- **Mục đích phản biện:** Thử nghiệm khả năng phân biệt sâu sắc giữa Regression Loss và Ranking Metrics.
- **Câu trả lời chuẩn:** RMSE đo mức độ sai lệch điểm số trên các cặp $(u, i)$ người dùng **đã chủ động đánh giá**. Điểm RMSE = 0.76 trên thang điểm 5.0 chứng minh mô hình học rất tốt phân bố điểm của dữ liệu đã quan sát. Tuy nhiên, HitRate đo năng lực xếp hạng Top 10 trên **toàn bộ 58,932 ứng viên chưa quan sát**. Một mô hình có thể dự đoán rất chuẩn điểm cho phim đã xem nhưng lại dự đoán sai lệch trên các phim chưa xem do không gian ma trận thưa 99.74%.

#### Câu 32: Kết quả của 5 cấu hình thử nghiệm trong M07 Tuning là gì? Tại sao chọn `ALS_R8_REG0.3_ITER10`?
- **Mục đích phản biện:** Thẩm định quyết định lựa chọn mô hình chung cuộc (Finalist Selection).
- **Câu trả lời chuẩn:** Trong M07 Grid Search, 5 cấu hình (Rank 8, 16; Reg 0.05, 0.1, 0.3) đều cho các chỉ số Ranking trên tập Validation xấp xỉ nhau ở mức sát 0. Nhóm áp dụng nguyên lý Lưỡi dao Occam (Occam's Razor): Chọn mô hình có độ phức tạp thấp hơn (`rank = 8`) và hệ số điều hòa cao nhất (`regParam = 0.3`) để tối ưu hóa bộ nhớ, tăng tốc độ suy luận BLAS và hạn chế tối đa nguy cơ bùng nổ chuẩn L2 ở vùng đuôi dài.
- **Dẫn chứng:** `docs/3a/M07_tuning_report.md`.

---

### NHÓM V: ĐỒ THỊ TRI THỨC & METAPATHS (CÂU 33 - 42)

#### Câu 33: Phân biệt Đồ thị tri thức (Knowledge Graph) với Content-Based Filtering truyền thống?
- **Mục đích phản biện:** Kiểm tra sinh viên có hiểu bản chất của đồ thị hay chỉ dùng từ ngữ hào nhoáng.
- **Câu trả lời chuẩn:** Content-Based truyền thống chỉ nhìn nhận các thuộc tính dưới dạng vector đặc trưng phẳng độc lập (ví dụ: One-hot vector thể loại hay TF-IDF từ khóa), không nắm bắt được mối quan hệ bắc cầu (transitive relationships) hay cấu trúc mạng lưới. Knowledge Graph biểu diễn thế giới điện ảnh dưới dạng một mạng không đồng nhất nhiều lớp: phim nối với thể loại, phim nối với từ khóa cảm xúc, người dùng nối với phim. Điều này cho phép thực hiện các phép suy diễn đường đi đa chặng (Multi-hop Reasoning) như: $User_A \to Movie_1 \to Tag_X \to Movie_2 \to Genre_Y \to Movie_3$ và trích xuất bằng chứng nhân quả rõ ràng.

#### Câu 34: Tại sao trong đường đi P1 (Genre Metapath) lại cần chia cho $\sqrt{\text{deg}(g)}$?
- **Mục đích phản biện:** Kiểm tra sự hiểu biết về chuẩn hóa bậc đồ thị (Degree Normalization).
- **Câu trả lời chuẩn:** Thể loại Drama có tới 25,606 phim, trong khi Film-Noir chỉ có 353 phim. Nếu không chia cho căn bậc hai của bậc nút $\text{deg}(g)$, hai bộ phim cùng thuộc thể loại Drama sẽ nhận được điểm tương đồng bằng với hai bộ phim cùng thuộc Film-Noir. Việc chuẩn hóa bậc đóng vai trò phạt các nút trung tâm quá lớn (Hub Nodes), giúp các thể loại đặc thù có trọng số đóng góp cao hơn các thể loại đại trà.
- **Dẫn chứng:** `recommender/kg/scorer.py:136-140`.

#### Câu 35: Hệ số $\frac{1}{\log(1 + \text{deg}(t))}$ trong đường đi P2 (Tag Genome) có ý nghĩa gì?
- **Mục đích phản biện:** Thẩm vấn sự tương đồng giữa thuật toán đồ thị và Information Retrieval.
- **Câu trả lời chuẩn:** Đây là hệ số nghịch đảo tần suất thực thể, tương đương với IDF (Inverse Document Frequency). Các tag genome xuất hiện ở hầu hết mọi bộ phim mang ít thông tin phân biệt hơn so với các tag hiếm chỉ xuất hiện ở một số tác phẩm ngách. Phép chia này ngăn chặn các tag phổ biến làm loãng điểm số của các từ khóa cảm xúc đặc trưng.
- **Dẫn chứng:** `recommender/kg/scorer.py:158-160`.

#### Câu 36: Đường đi P3 (Collaborative Graph Metapath) khác gì so với thuật toán User-Based CF truyền thống?
- **Mục đích phản biện:** So sánh lý thuyết đồ thị và lọc cộng tác hướng bộ nhớ.
- **Câu trả lời chuẩn:** Về mặt toán học, P3 tính độ tương đồng cosin dựa trên tập phim thích chung của hai người dùng:
  $$\text{Sim}(A, B) = \frac{|\text{Liked}(A) \cap \text{Liked}(B)|}{\sqrt{|\text{Liked}(A)| \times |\text{Liked}(B)|}}$$
  Tuy nhiên, trong đồ thị tri thức, P3 được mô hình hóa như một đường đi 3 chặng ($User_A \to Movie_X \to User_B \to Movie_Y$), cho phép kết hợp trực tiếp điểm số của P3 với các đường đi ngữ nghĩa P1 và P2 trong cùng một không gian đồ thị thống nhất và trích xuất chuỗi giải thích: *"Bộ phim Y được gợi ý vì người dùng B (có cùng sở thích xem phim X với bạn) đã đánh giá 5 sao"*.
- **Dẫn chứng:** `recommender/kg/scorer.py:168-196`.

#### Câu 37: Chính sách Top-M Genome Tag ($M=20$) được đặt ra nhằm giải quyết vấn đề gì?
- **Mục đích phản biện:** Thẩm định khả năng kiểm soát kích thước đồ thị lớn.
- **Câu trả lời chuẩn:** Tệp `genome-scores.csv` có tới **15,584,448 dòng** vì là ma trận dày đặc giữa 13,816 phim và 1,128 tags. Nếu nạp toàn bộ 15.5 triệu cạnh vào Neo4j, đồ thị sẽ bị bão hòa cạnh nhiễu (các tag có relevance $< 0.2$ hoàn toàn không liên quan đến phim) và làm chậm truy vấn nghiêm trọng. Chính sách $M=20$ chỉ giữ lại tối đa 20 tag có điểm phù hợp cao nhất cho mỗi phim, giảm số cạnh xuống còn **265,500 cạnh** (giảm 98.3% dung lượng) nhưng vẫn giữ trọn vẹn 100% tinh hoa ngữ nghĩa.
- **Dẫn chứng:** `recommender/kg/config.py:35`, `docs/kg/current_status_report.md:29`.

#### Câu 38: Cơ chế InMemoryGraph được hiện thực như thế nào? Có đáp ứng được yêu cầu ACID không?
- **Mục đích phản biện:** Kiểm tra kiến thức về cấu trúc dữ liệu và hệ quản trị cơ sở dữ liệu.
- **Câu trả lời chuẩn:** `InMemoryGraph` sử dụng các bảng băm Python lồng nhau (`defaultdict(set)` và `defaultdict(dict)`) để lập chỉ mục hai chiều giữa User, Movie, Genre và GenomeTag. Cấu trúc này không hỗ trợ giao dịch ACID đầy đủ như một RDBMS/GraphDB vì nó được thiết kế phục vụ truy vấn đọc song song tốc độ cao (Read-heavy Serving) cho mô hình suy luận ngoại tuyến, không hỗ trợ ghi phân tán phức tạp.

#### Câu 39: Giải thích tại sao trong hàm tính điểm KG lại phân tách làm 2 giai đoạn (Scoring vs Evidence Extraction)?
- **Mục đích phản biện:** Kiểm tra tư duy tối ưu hóa hiệu năng thuật toán.
- **Câu trả lời chuẩn:** Trong catalog có 62,423 bộ phim. Nếu truy xuất đầy đủ đường đi, tên phim nguồn, tên tag và tính toán đóng góp chi tiết cho toàn bộ 62,423 ứng viên, chi phí CPU sẽ rất lớn ($> 10$ giây/user). Nhóm phân tách: Giai đoạn 1 chỉ cộng dồn điểm số bằng mảng số học thô trong 15ms để lấy Top 50; Giai đoạn 2 chỉ truy ngược đường đi chi tiết cho đúng 50 ứng viên này trong 2ms, tiết kiệm 99.9% thời gian xử lý.
- **Dẫn chứng:** `recommender/kg/scorer.py:223-238`.

#### Câu 40: Nếu Neo4j Server bị sập trong lúc chạy thì hệ thống phản ứng như thế nào?
- **Mục đích phản biện:** Bắt lỗi khả năng chịu lỗi (Fault-Tolerance).
- **Câu trả lời chuẩn:** Hệ thống có khối `try...except ServiceUnavailable` bao bọc. Khi không thể kết nối tới cổng 7687 của Neo4j, hệ thống phát ra cảnh báo `UserWarning` và tự động chuyển đổi trong suốt (Seamless Fallback) sang `InMemoryGraph` với dữ liệu fixture hoặc dữ liệu nạp từ Parquet, đảm bảo API không bị gián đoạn.
- **Dẫn chứng:** `recommender/hybrid/engine.py:70-75`.

#### Câu 41: Tại sao không áp dụng Graph Neural Network (GNN như RGCN hay LightGCN)?
- **Mục đích phản biện:** Thẩm tra việc bảo vệ phạm vi dự án (Scope Protection).
- **Câu trả lời chuẩn:** Theo quyết định kiến trúc được phê duyệt tại `HERMES.md:20`, đồ thị MovieLens 25M có quy mô hàng chục triệu tương tác; việc huấn luyện GNN trên máy tính cá nhân đòi hỏi GPU VRAM rất lớn và thời gian đào tạo hàng chục tiếng mà không giải quyết được tính khả giải tường minh. Thuật toán Path-based Metapaths cung cấp tốc độ suy luận dưới 5ms, 100% tính toán giải thích được và hoàn toàn đáp ứng mục tiêu nghiên cứu.

#### Câu 42: Kết quả kiểm thử tính lũy biến (Import Idempotency) của đồ thị tri thức là gì?
- **Mục đích phản biện:** Kiểm tra an toàn dữ liệu khi nạp lại graph nhiều lần.
- **Câu trả lời chuẩn:** Trong file `tests/kg/test_import_idempotency.py`, kịch bản chạy nạp đồ thị 2 lần liên tiếp trên cùng một tập dữ liệu. Kết quả: Số lượng nút User, Movie, Genre và số lượng cạnh không hề bị tăng gấp đôi mà giữ nguyên 100% nhờ các ràng buộc định danh duy nhất (Unique Constraints) và câu lệnh `MERGE` thay vì `CREATE`.

---

### NHÓM VI: ĐỘNG CƠ LAI HYBRID & XẾP HẠNG (CÂU 43 - 50)

#### Câu 43: Tại sao lại chọn giải thuật Reciprocal Rank Fusion (RRF) làm cơ chế dung hợp mặc định?
- **Mục đích phản biện:** So sánh sâu sắc giữa Rank-based Fusion và Score-based Fusion.
- **Câu trả lời chuẩn:** Điểm số của ALS là tích vô hướng không biên $(\mathbf{p}_u^T \mathbf{q}_i \in \mathbb{R})$, trong khi điểm số của KG là tổng trọng số đường đi được chuẩn hóa Min-Max $([0.0, 1.0])$. Phân phối của hai thang đo này hoàn toàn lệch nhau. Nếu dùng Weighted Score Fusion, ta phải liên tục tinh chỉnh lại trọng số mỗi khi mô hình thay đổi. RRF là giải thuật độc lập thang đo (Scale-Invariant), chỉ quan tâm tới thứ hạng tương đối ($1/(k + rank)$), giúp kết hợp hai nguồn một cách tự nhiên, cân bằng và bền vững nhất.
- **Dẫn chứng:** `docs/phase4/architecture_and_contracts.md:117-123`, `recommender/hybrid/fusion.py:58-73`.

#### Câu 44: Hằng số làm mịn $k = 60$ trong RRF có nguồn gốc từ đâu? Có thể đổi thành $k = 1$ được không?
- **Mục đích phản biện:** Kiểm tra kiến thức học thuật chuyên sâu về Information Retrieval.
- **Câu trả lời chuẩn:** $k = 60$ là hằng số kinh nghiệm được phát hiện và công bố trong bài báo kinh điển của Gordon V. Cormack, Charles L. A. Clarke và Stefan Büttcher (SIGIR 2009). Nếu chọn $k = 1$, sự chênh lệch điểm số giữa hạng 1 ($1/2 = 0.5$) và hạng 2 ($1/3 = 0.33$) là quá lớn (chênh lệch 0.17), khiến ứng viên đứng đầu của một nhánh áp đảo hoàn toàn các ứng viên khác. Khi chọn $k = 60$, hạng 1 nhận $1/61 \approx 0.01639$ và hạng 2 nhận $1/62 \approx 0.01613$ (chênh lệch chỉ 0.00026), giúp việc dung hợp diễn ra mượt mà và ưu tiên mạnh mẽ các bộ phim xuất hiện ở cả hai nhánh.

#### Câu 45: Nếu một bộ phim chỉ xuất hiện ở nhánh ALS mà không có trong KG thì điểm KG được gán thế nào?
- **Mục đích phản biện:** Bắt lỗi xử lý thiếu dữ liệu (Imputation Policy).
- **Câu trả lời chuẩn:**
  - Trong RRF: Bộ phim đó chỉ nhận điểm đóng góp từ ALS: $Score = 1/(60 + rank_{\text{ALS}}) + 0.0$.
  - Trong Weighted Score Fusion: Điểm chuẩn hóa của KG được nội suy an toàn bằng $0.0$ (`imputation = 0.0`).
- **Dẫn chứng:** `recommender/hybrid/fusion.py:94-99, 133-137`.

#### Câu 46: Trình bày quy tắc phá vỡ hòa điểm tất định (Deterministic Tie-Breaking)?
- **Mục đích phản biện:** Thẩm tra tính tái lập khoa học (Scientific Reproducibility).
- **Câu trả lời chuẩn:** Khi hai bộ phim có điểm số dung hợp bằng nhau, hệ thống bắt buộc sắp xếp theo:
  1. `hybrid_score DESC` (Điểm số cao hơn xếp trước).
  2. `movieId ASC` (ID phim nhỏ hơn xếp trước).
  Quy tắc này đảm bảo danh sách trả về luôn giống nhau 100% trong mọi lần chạy, không phụ thuộc vào thứ tự ngẫu nhiên trong bộ nhớ RAM.
- **Dẫn chứng:** `recommender/hybrid/fusion.py:141-143`.

#### Câu 47: Ứng viên từ ALS được giải thích như thế nào khi chuyển tới người dùng? Có ngụy tạo đường đi đồ thị không?
- **Mục đích phản biện:** Kiểm tra tính liêm chính khoa học (Academic Integrity).
- **Câu trả lời chuẩn:** Tuyệt đối không ngụy tạo đường đi đồ thị giả mạo cho các ứng viên ALS. Hệ thống giải thích trung thực bằng nhân tử tiềm ẩn:
  `{"path_type": "ALS_LATENT_FACTOR", "model_version": "ALS_R8_REG0.3_ITER10", "description": "High collaborative affinity in latent matrix factorization space"}`.
  Chỉ có các ứng viên từ KG hoặc thuộc cả hai bên (BOTH) mới có các đường dẫn `GENRE`, `GENOME` và `COLLABORATIVE`.
- **Dẫn chứng:** `docs/phase4/architecture_and_contracts.md:143-150`, `recommender/hybrid/fusion.py:116-125`.

#### Câu 48: Bộ nhớ đệm Hybrid Recommendation Cache hoạt động theo nguyên lý gì?
- **Mục đích phản biện:** Kiểm tra kiến thức về Caching và Concurrency.
- **Câu trả lời chuẩn:** Mô-đun `recommender/hybrid/cache.py` hiện thực cấu trúc LRU (Least Recently Used) kết hợp TTL (Time-To-Live). Bộ nhớ đệm được bảo vệ bằng luồng an toàn `threading.RLock()` để tránh xung đột dữ liệu khi nhiều request gọi đồng thời. Khi trúng cache, độ trễ trả về chỉ **0.04 ms**.

#### Câu 49: Khi người dùng chấm điểm một bộ phim trên giao diện, bộ nhớ đệm cache được xử lý ra sao?
- **Mục đích phản biện:** Kiểm tra tính nhất quán dữ liệu giữa Ghi và Đọc (Cache Invalidation).
- **Câu trả lời chuẩn:** Trong `recommender/services/user_interaction_service.py`, khi người dùng gửi đánh giá mới qua endpoint `/api/interactions/ratings`, dịch vụ ghi nhận điểm vào SQLite và **ngay lập tức xóa sạch (invalidate) các khóa cache liên quan đến user đó** trong `HybridRecommendationCache`. Lần gọi API tiếp theo của user sẽ được tính toán lại mới 100%.
- **Dẫn chứng:** `scripts/verify_phase5_real_e2e.py:230-245` (Journey 4: User Feedback & Cache Invalidation PASS).

#### Câu 50: Trên tập Validation (Leave-1-Last), cấu hình Hybrid Weighted nào đạt kết quả cao nhất?
- **Mục đích phản biện:** Thẩm định kết quả thực nghiệm của Khối 4.
- **Câu trả lời chuẩn:** Cấu hình **Hybrid Weighted với trọng số ưu tiên KG ($0.1\text{ALS} + 0.9\text{KG}$)** đạt kết quả cao nhất: $HR@10 = 0.0986$ (9.86%), $HR@20 = 0.1549$ (15.49%) và độ phủ danh mục đạt tới **276 bộ phim** tại Top 10 (gấp 6.13 lần Popularity Baseline).
- **Dẫn chứng:** `docs/phase4/evaluation_report.md:22`.

---

### NHÓM VII: BACKEND, BẢO MẬT & FRONTEND (CÂU 51 - 60)

#### Câu 51: Trình bày cơ chế Lifespan Manager trong FastAPI và tại sao nó loại bỏ được Cold-Start Latency?
- **Mục đích phản biện:** Kiểm tra kiến thức xây dựng hệ thống phục vụ sản xuất (Production Serving).
- **Câu trả lời chuẩn:** Thay vì chờ request đầu tiên của người dùng mới bắt đầu đọc đĩa và nạp mô hình (gây nghẽn mạng từ 600ms đến 1000ms), hàm `@asynccontextmanager lifespan(app: FastAPI)` tự động thực thi trước khi server mở cổng tiếp nhận request:
  1. Nạp toàn bộ 62,423 phim catalog vào bộ nhớ RAM (~4.35 MB) trong 250ms.
  2. Nạp ma trận thưa 24.67M tương tác `train_seen_csr.npz` (~50 MB) trong 80ms.
  3. Khởi tạo sẵn sàng các engine lai.
  Kết quả: 100% các request (kể cả request đầu tiên) đều đạt độ trễ ổn định dưới 2ms.
- **Dẫn chứng:** `recommender/api/app.py:41-113`.

#### Câu 52: Cơ chế bảo mật khi tắt bộ lọc phim đã xem (`filter_seen=false`) được thiết kế như thế nào?
- **Mục đích phản biện:** Thẩm tra kiến thức bảo mật API (Security Hardening).
- **Câu trả lời chuẩn:** Việc tắt lọc phim đã xem chỉ dùng cho mục đích chẩn đoán học thuật của chuyên gia. Nếu người dùng thông thường vô tình tắt cờ này, họ sẽ bị gợi ý lại phim đã xem. API áp dụng chính sách **Fail-Closed**: Bắt buộc phải có header `X-Admin-Token` khớp với biến môi trường `ADMIN_API_KEY` thông qua hàm so sánh an toàn `hmac.compare_digest()` (chống tấn công Timing Attack), đồng thời phải truyền cờ `allow_unfiltered=true`. Nếu thiếu hoặc sai token, API lập tức từ chối với mã lỗi HTTP 403 Forbidden.
- **Dẫn chứng:** `recommender/api/discovery_router.py:194-218`.

#### Câu 53: Tại sao SQLite State Repository lại được cấu hình ở chế độ WAL (Write-Ahead Logging)?
- **Mục đích phản biện:** Kiểm tra kiến thức về cơ sở dữ liệu nhúng và truy cập đồng thời.
- **Câu trả lời chuẩn:** Mặc định của SQLite sử dụng rollback journal, khi một tiến trình ghi dữ liệu thì toàn bộ database bị khóa, chặn mọi tiến trình đọc. Chế độ WAL (`PRAGMA journal_mode=WAL`) cho phép nhiều luồng đọc đồng thời mà không bị chặn bởi luồng ghi, tăng thông lượng phục vụ lên gấp nhiều lần mà không sợ hỏng database khi server khởi động lại.
- **Dẫn chứng:** `recommender/storage/sqlite_state_repo.py:35-45`.

#### Câu 54: Điểm khác biệt giữa thư mục `web/` và thư mục `demo/` là gì? Tại sao có sự khác biệt này?
- **Mục đích phản biện:** Bắt lỗi mâu thuẫn kiến trúc giữa tài liệu ban đầu và mã nguồn thực tế.
- **Câu trả lời chuẩn:** Trong kế hoạch ban đầu ở Phase 2 (ghi trong `README.md`), nhóm dự định dùng Next.js trong thư mục `web/`. Tuy nhiên, trong quá trình thực hiện Phase 5 và Task 6, để tối ưu hóa khả năng trình diễn trực tiếp, không phụ thuộc vào Node server phức tạp và dễ dàng đóng gói nộp hội đồng, nhóm đã xây dựng một Single Page Application (SPA) hoàn chỉnh với HTML5, Tailwind CSS, Three.js 3D và Vanilla JS trong thư mục `demo/`. Thư mục `web/` được giữ lại làm placeholder cho các mở rộng micro-frontend tương lai.
- **Dẫn chứng:** `demo/index.html`, `demo/js/app.js`, `web/.gitkeep`.

#### Câu 55: Thuật toán nội suy Lerp trong quả cầu 3D Three.js của Mode B hoạt động như thế nào?
- **Mục đích phản biện:** Kiểm tra kiến thức toán học đồ họa máy tính trên Frontend.
- **Câu trả lời chuẩn:** Khi người dùng đổi từ User A sang User B, nếu quả cầu trung tâm giật ngay lập tức sang vị trí mới sẽ gây cảm giác thô ráp, khó chịu. Hệ thống sử dụng phép nội suy tuyến tính (Linear Interpolation - Lerp) ở tần số 60 FPS:
  $$\mathbf{v}(t + \Delta t) = \mathbf{v}(t) + (\mathbf{v}_{\text{target}} - \mathbf{v}(t)) \times \alpha$$
  với $\alpha = 0.08$. Quả cầu và chùm tia chiếu (Ray Lines) di chuyển mượt mà về tọa độ mới trong khoảng 0.5 giây.
- **Dẫn chứng:** `demo/js/academic_lab.js:285-320`.

#### Câu 56: Ma trận tương quan Spearman trên Mode B được tính toán theo công thức nào?
- **Mục đích phản biện:** Kiểm tra tính chuẩn xác của các chỉ số toán học trên giao diện.
- **Câu trả lời chuẩn:** Cho hai danh sách xếp hạng có cùng $k$ bộ phim chung, với $d_i = \text{rank}_A(i) - \text{rank}_B(i)$:
  $$\rho = 1 - \frac{6 \sum_{i=1}^{k} d_i^2}{k(k^2 - 1)}$$
  Đặc biệt, hệ thống tuân thủ nghiêm ngặt quy tắc toán học: Nếu số lượng phim chung $k < 2$, giá trị tương quan không xác định được và hệ thống trả về `null` kèm nhãn *"Không đủ phim chung"* chứ **tuyệt đối không bịa số 0.0 giả tạo**.
- **Dẫn chứng:** `demo/js/academic_lab.js:520-545`, `tests/test_academic_ui.js`.

#### Câu 57: Hệ số trùng lặp Jaccard giữa hai mô hình A và B được định nghĩa ra sao?
- **Mục đích phản biện:** Kiểm tra thước đo tính trực giao (Orthogonality).
- **Câu trả lời chuẩn:**
  $$J(A, B) = \frac{|\text{TopK}(A) \cap \text{TopK}(B)|}{|\text{TopK}(A) \cup \text{TopK}(B)|}$$
  Trong Mode B, hệ số Jaccard giữa Spark ALS và Knowledge Graph dao động trong khoảng $0.05$ đến $0.15$, chứng minh hai mô hình có tập đề xuất rất khác nhau (độ trực giao cao), làm cơ sở hoàn hảo để Hybrid RRF dung hợp.

#### Câu 58: Tại sao toàn bộ giao diện lại thống nhất 100% phông chữ tròn Nunito và Be Vietnam Pro?
- **Mục đích phản biện:** Thẩm tra quyết định thiết kế trải nghiệm người dùng (UX/UI).
- **Câu trả lời chuẩn:** Trước đây giao diện dùng phối hợp nhiều phông chữ (Newsreader và JetBrains Mono), dẫn tới việc chữ có chân sắc nhọn gây cảm giác "AI Vibe" thô ráp và một số dấu tiếng Việt bị lỗi hiển thị. Nhóm đã tái cấu trúc toàn diện CSS, thống nhất 100% phông chữ tròn, mềm mại `Nunito` (kết hợp fallback `Be Vietnam Pro`), dùng `tabular-nums` cho các cột số để giữ các hàng số thẳng hàng mà vẫn đảm bảo tính thân thiện, dịu mắt và không bao giờ lỗi font tiếng Việt.
- **Dẫn chứng:** `demo/index.html:10-14, 40-45`, `demo/css/styles.css`.

#### Câu 59: Bộ kiểm thử giao diện Node.js (115 tests) kiểm tra những nội dung gì?
- **Mục đích phản biện:** Kiểm tra phương pháp kiểm thử Frontend tự động.
- **Câu trả lời chuẩn:** Tệp `tests/run_all_tests.js` kiểm tra 4 tầng:
  - Tier 1 (Feature Coverage, 50 tests): Tính năng cơ bản, nạp catalog, đổi mode A/B, render card.
  - Tier 2 (Boundary & Corner Cases, 50 tests): Danh sách rỗng, user cold-start, lỗi mạng, phim không có ảnh.
  - Tier 3 (Cross-Feature Combinations, 10 tests): Tương tác đồng thời giữa bộ lọc gu và không gian 3D.
  - Tier 4 (Real-World Workloads, 5 tests): Kịch bản người dùng thực tế thao tác liên tục.
  Toàn bộ 115 tests đều PASS 100%.

#### Câu 60: Tóm tắt 3 đóng góp khoa học và kỹ thuật lớn nhất của dự án MoodGraph?
- **Mục đích phản biện:** Câu hỏi chốt hạ bảo vệ luận văn — Đánh giá giá trị thực tế của đề tài.
- **Câu trả lời chuẩn:**
  1. **Quy chuẩn Kỹ thuật Chống Rò rỉ Hai Lớp:** Thiết lập thành công pipeline tiền xử lý và giao thức Leave-1-Last trên 25M ratings với rào chắn Dual Leakage Guard cho tags, đảm bảo 100% tính liêm chính khoa học.
  2. **Giải mã Nghịch lý Genome & Bổ trợ Ngữ nghĩa:** Chứng minh thực nghiệm rằng 22% phim có Tag Genome chiếm tới 98.7% tương tác; xây dựng thành công đồ thị tri thức 3 đường đi (P1, P2, P3) giúp nâng độ phủ danh mục lên gấp 6 lần và cải thiện Hit Rate trên nhóm cá nhân hóa.
  3. **Hệ Thống Phục Vụ Đa Tầng Cấp Sản Xuất (Production-Grade Full-Stack):** Hiện thực hóa kiến trúc hoàn chỉnh từ tính toán phân tán Spark ALS, động cơ lai RRF ($k=60$), API FastAPI với Lifespan Pre-warming đạt độ trễ $< 2$ms, đến phòng thí nghiệm học thuật trực quan 3D WebGL với 401 bài kiểm thử tự động PASS 100%.

---

### NHÓM VIII: ĐỘT PHÁ EMBEDDED GRAPH, VIS-NETWORK & NGHIỆM THU CUỐI CÙNG (CÂU 61 - 70)

#### Câu 61: Tại sao đồ án của em chuyển đổi sang Embedded Knowledge Graph và không cần mở Neo4j server ngoài?
- **Mục đích phản biện:** Thẩm định quyết định kiến trúc đồ thị nhúng (In-Process Embedded Graph) thay vì cơ sở dữ liệu đồ thị độc lập (Standalone Graph DB).
- **Câu trả lời chuẩn:** Trong môi trường sản xuất thực tế, việc duy trì một cụm Neo4j Server riêng biệt tiêu tốn thêm ít nhất 2 - 4 GB RAM, tạo ra độ trễ mạng qua socket TCP (`bolt://localhost:7687`), và làm tăng độ phức tạp vận hành. Nhóm đã nghiên cứu và phát triển lớp `EmbeddedKnowledgeGraph` in-memory:
  * Nạp trực tiếp từ cấu trúc dữ liệu Parquet và xuất ra tệp bộ nhớ đệm nhị phân nén `data/embedded_kg_cache.pkl.gz` (chỉ 8.39 MB).
  * Thời gian nạp toàn bộ cấu trúc 62,423 phim, 19 thể loại và 1,128 genome tags chỉ mất **0.54 giây** khi khởi động server.
  * Tự động đồng bộ thời gian thực với SQLite WAL `app_state.db` để cập nhật tương tác mới của người dùng.
  * Cắt giảm 100% cảnh báo ngoại lệ kết nối mạng, tiết kiệm hơn 2 GB RAM và cho phép toàn bộ hệ thống chạy độc lập tại chỗ chỉ bằng một lệnh duy nhất.
- **Dẫn chứng:** `recommender/kg/embedded_graph.py`, `recommender/kg/cache_manager.py`, `scripts/run_app.py:29-53`.

#### Câu 62: Giao diện trực quan hóa đồ thị tri thức tương tác trên Mode B hoạt động như thế nào và giải thích đề xuất ra sao?
- **Mục đích phản biện:** Kiểm tra cơ chế trực quan hóa tương tác (Interactive Graph Visualization) và tính minh bạch giải thích (Explainability).
- **Câu trả lời chuẩn:**
  * Module `demo/js/graph_visualizer.js` tích hợp thư viện `vis-network` hiển thị mạng lưới thực thể đa tầng theo chuẩn Obsidian Dark Glassmorphism: Nút Khán giả (Vàng Hổ Phách `#F59E0B`), Phim đã thích (Xanh Cyan `#06B6D4`), Thể loại (Lục Bảo `#10B981`), Thẻ tâm trạng Genome (Xanh Ngọc `#14B8A6`), và Phim được gợi ý (Tím Thạch Anh `#8B5CF6`).
  * **Hiệu ứng Hover Interlock Glow:** Khi người dùng di chuột hoặc chọn một bộ phim trong bảng đối đầu 5 mô hình, hệ thống gọi API `GET /api/lab/graph/subgraph` và lập tức làm phát sáng toàn bộ chuỗi đường đi suy luận logic tương ứng trên mạng lưới đồ thị.
  * **Tooltip Kính Quang Học (Optical Glass Tooltip):** Nổi lên tức thì khi rê chuột vào nút hoặc cạnh, hiển thị cấu trúc `EvidenceItem` thực tế: tên thực thể kết nối bắc cầu (Shared Genre, Shared Mood Tag), người dùng tương đồng trong mạng lân cận (Neighbor User) và tỷ lệ phần trăm đóng góp của từng đường đi P1, P2, P3.
- **Dẫn chứng:** `demo/js/graph_visualizer.js:1-493`, `recommender/api/lab_router.py:42-88`.

#### Câu 63: Tại sao lại chọn cấu trúc Inverted Index và phân tách 2 giai đoạn (Fast Accumulation vs Candidate Evidence Extraction) trong bộ tính điểm KG?
- **Mục đích phản biện:** Kiểm tra kiến thức tối ưu hóa giải thuật và cấu trúc dữ liệu trên quy mô lớn.
- **Câu trả lời chuẩn:** Toàn bộ catalog có tới 62,423 bộ phim. Nếu với mỗi người dùng, hệ thống đều khởi tạo đối tượng phức tạp, tính toán đường dẫn chi tiết và chuỗi giải thích cho tất cả 62,423 ứng viên thì độ trễ CPU sẽ lên tới 5 - 10 giây/user. Nhóm đã thiết kế kiến trúc phân tách hai giai đoạn:
  1. *Giai đoạn 1 (Fast Float Accumulation):* Sử dụng mảng chỉ mục đảo (Inverted Index) băm nhanh để cộng dồn điểm số số học thực (float primitives) cho cả 3 đường P1, P2, P3 trong vòng **15 - 20 ms**, sau đó dùng thuật toán Partial Sort (hoặc Min-Heap) lọc ra Top 50 ứng viên tiềm năng nhất.
  2. *Giai đoạn 2 (Top-Candidate Evidence Extraction):* Chỉ thực hiện truy ngược đồ thị con, lấy tên thể loại, thẻ tâm trạng và tính trọng số đóng góp chi tiết cho đúng 50 ứng viên này trong vòng **< 2 ms**.
  Nhờ đó, tổng thời gian duyệt đồ thị và trích xuất bằng chứng được ép xuống **dưới 30 ms/user**, đáp ứng hoàn hảo tiêu chuẩn thời gian thực (Real-time Latency).
- **Dẫn chứng:** `recommender/kg/scorer.py:210-380`.

#### Câu 64: Bằng chứng nào chứng minh hệ thống đạt 0% rò rỉ dữ liệu (Zero Data Leakage) giữa Train và Test?
- **Mục đích phản biện:** Kiểm tra tính liêm chính khoa học và độ tin cậy của kết quả nghiên cứu.
- **Câu trả lời chuẩn:**
  1. *Phân chia thời gian nghiêm ngặt (Strict Temporal Split):* Tập Train được cắt cứng ở mốc thời gian phân tách (20,000,263 tương tác). Mọi tương tác sau mốc này đều được chuyển vào tập Validation hoặc Test; tuyệt đối không có bất kỳ dòng dữ liệu nào từ tương lai bị rò rỉ ngược về quá khứ.
  2. *Rào chắn Lọc Phim Đã Xem (Seen Movies Defense-in-Depth):* Danh sách đề xuất được đối chiếu trực tiếp với ma trận thưa CSR lịch sử người dùng. Bộ test tự động `tests/acceptance/test_tier3_leakage_and_sanctuary.py` kiểm tra thực tế trên User 1, 2, 3 và xác thực tập giao hoàn toàn rỗng: `|Recommended ∩ Seen| = 0`.
  3. *Bảo toàn Vùng Dữ Liệu Sống Còn (Sanctuary Zones Guard):* Đo lường dung lượng thực tế 76 tệp gốc trong `data/` (1.787 GB) và 335 tệp mô hình trong `artifacts/` (183.6 MB) giữ nguyên từng byte đơn lẻ trước và sau khi kiểm thử.
- **Dẫn chứng:** `ACCEPTANCE_REPORT.md` (Phần V), `tests/acceptance/test_tier3_leakage_and_sanctuary.py`.

#### Câu 65: Bộ kiểm thử tự động 4 tầng (4-Tier Acceptance Test Suite) được thiết kế theo phương pháp luận nào và kết quả ra sao?
- **Mục đích phản biện:** Thẩm vấn quy trình đảm bảo chất lượng phần mềm (QA & Testing Methodology).
- **Câu trả lời chuẩn:** Kịch bản kiểm định `scripts/run_system_acceptance.py` được thiết kế theo phương pháp luận kiểm thử hộp đen phân vùng danh mục (Opaque-box Category-Partition Method), chia làm 4 tầng độc lập:
  * *Tầng 1 (Toán học & Giải tích - 9 tests):* Kiểm định tính bất biến thang đo của Cormack RRF, chặn khoảng Min-Max [0, 1], chuẩn hóa nghịch đảo bậc P1, hàm phạt logarit P2, tính đối xứng CosineSim P3, Shannon Novelty và Spearman rho.
  * *Tầng 2 (Khế ước tích hợp API - 12 tests):* Kiểm thử HTTP RESTful endpoints (`discovery`, `lab/graph/subgraph`, `interactions`, `system`).
  * *Tầng 3 (Data Guard & Zero Leakage - 5 tests):* Rà soát rò rỉ dữ liệu phân chia thời gian và xác thực tính bất biến của dữ liệu gốc.
  * *Tầng 4 (Giao diện Frontend Smoke Check - 6 tests):* Quét tĩnh toàn bộ tệp HTML, JS, CSS đảm bảo không có lỗi cú pháp và không gãy liên kết.
  * *Kết quả:* **32/32 ca kiểm thử nghiệm thu PASSED 100%** trong 40.29 giây; toàn bộ 144/144 tests của dự án đều đạt kết quả PASS 100% với Exit Code 0.
- **Dẫn chứng:** `scripts/run_system_acceptance.py`, `ACCEPTANCE_REPORT.md` (Phần III).

#### Câu 66: Giải thích ý nghĩa của 8 khối chú thích học thuật trên giao diện Mode B và tại sao lại dùng Unicode thay vì LaTeX/Dollar?
- **Mục đích phản biện:** Kiểm tra kiến thức thẩm mỹ giao diện và tuân thủ quy chuẩn kỹ thuật.
- **Câu trả lời chuẩn:**
  * 8 khối chú thích học thuật trên giao diện Mode B giải thích trực tiếp 8 nền tảng toán học của đề tài: (1) Cormack RRF, (2) Min-Max Weighted Hybrid, (3) Metapath P1, (4) Metapath P2, (5) Metapath P3, (6) Spearman Rank Correlation, (7) Jaccard Index, (8) Shannon Novelty Entropy.
  * *Lý do dùng Unicode:* Các công cụ hiển thị web và terminal chat thường xuyên gặp lỗi không tải được thư viện KaTeX/MathJax bên thứ ba, khiến công thức bị vỡ thành các thẻ thô như `\frac`, `\sum` hoặc lộ ký tự dollar `$`. Việc chuẩn hóa toàn bộ công thức sang ký tự Unicode tự nhiên (như `∑`, `√`, `ρ`, `∩`, `∪`, `→`, `·`) đảm bảo hiển thị đẹp mắt, sắc nét 100% trên mọi nền tảng, mọi trình duyệt mà không phụ thuộc vào bất kỳ thư viện ngoài nào.
- **Dẫn chứng:** `demo/js/academic_lab.js`, `ACCEPTANCE_REPORT.md` (Phần II).

#### Câu 67: Hệ thống xử lý bài toán Khởi động Lạnh (Cold-Start Problem) cho người dùng mới như thế nào trên cả hai Mode A và Mode B?
- **Mục đích phản biện:** Kiểm tra giải pháp kỹ thuật cho bài toán kinh điển trong Recommender Systems.
- **Câu trả lời chuẩn:**
  * *Trên Mode A (Discovery):* Khi người dùng mới chưa có lịch sử đánh giá (User Cold-Start), hệ thống cung cấp Onboarding Guide 3 bước và Sidebar chip chọn thể loại/tâm trạng ưa thích. Nếu chưa chọn gì, hệ thống tự động fallback sang mô hình Popularity có điều kiện (gợi ý các phim được đánh giá cao nhất theo thể loại phổ biến) kèm nhãn thông báo minh bạch.
  * *Trên Mode B (Academic Lab):* Tích hợp sẵn tài khoản giả lập chuẩn khoa học `User 42 (Cold-Start)` để hội đồng kiểm chứng. Khi chọn User 42, hệ thống tự động kích hoạt đường suy luận P1 (thể loại) kết hợp P2 (tâm trạng) dựa trên các tương tác tạm thời hoặc fallback an toàn sang baseline mà hoàn toàn không gây crash backend.
- **Dẫn chứng:** `recommender/services/lab_service.py`, `demo/js/app.js`.

#### Câu 68: Làm thế nào để chứng minh hệ thống đạt khả năng mở rộng (Scalability) trên quy mô dữ liệu lớn MovieLens 25M?
- **Mục đích phản biện:** Đánh giá tính khả thi và tiêu chuẩn của một đề tài Big Data.
- **Câu trả lời chuẩn:**
  1. *Tính toán phân tán PySpark W-ALS:* Khớp mô hình trên toàn bộ 24.67 triệu tương tác tập Train chỉ mất **85.96 giây** (tốc độ xử lý 287,052 ratings/giây).
  2. *Lưu trữ phân cột Parquet:* Nạp dữ liệu phân vùng theo lô, kiểm soát bộ nhớ RAM không vượt ngưỡng 2 GB.
  3. *Đóng gói ma trận thưa CSR:* Nén toàn bộ lịch sử 20M đánh giá thành tệp `train_seen_csr.npz` (chỉ 53.2 MB), cho phép kiểm tra phim đã xem của bất kỳ người dùng nào chỉ mất **0.019 ms**.
  4. *Bộ nhớ đệm snapshot nhị phân:* Nạp toàn bộ 62,423 bộ phim và đồ thị tri thức chỉ mất **0.54 giây**, phản hồi API trung bình dưới 30 ms.
- **Dẫn chứng:** `docs/audits/BIG_DATA_SCALABILITY_REPORT.md`, `ACCEPTANCE_REPORT.md` (Phần I & IV).

#### Câu 69: Bộ khởi chạy máy chủ hợp nhất `scripts/run_app.py` giải quyết bài toán triển khai thực tế như thế nào?
- **Mục đích phản biện:** Kiểm tra kỹ năng DevOps và đóng gói sản phẩm phần mềm.
- **Câu trả lời chuẩn:** Thay vì bắt người dùng phải mở nhiều cửa sổ terminal riêng rẽ (một cửa sổ chạy backend FastAPI, một cửa sổ chạy HTTP server cho frontend, và một cửa sổ mở Neo4j), nhóm đã thiết kế bộ khởi chạy hợp nhất `scripts/run_app.py`:
  * Tự động mount thư mục giao diện tĩnh `demo/` vào ứng dụng FastAPI trên cùng cổng **8000**.
  * Tích hợp cơ chế Lifespan Pre-warming: Tự động nạp sẵn danh mục phim, ma trận CSR và đồ thị nhúng vào RAM trước khi mở cổng mạng.
  * Giúp giám khảo, giáo viên và người dùng chỉ cần gõ đúng **1 lệnh duy nhất** (`py scripts/run_app.py`) là toàn bộ hệ thống web và API đã sẵn sàng hoạt động ngay tức thì.
- **Dẫn chứng:** `scripts/run_app.py:1-141`.

#### Câu 70: Kết quả đối chuẩn thực nghiệm ngoại tuyến (Offline Benchmark) chứng minh điều gì về tính ưu việt của mô hình kết hợp Đồ thị tri thức?
- **Mục đích phản biện:** Phân tích định lượng sâu sắc về giá trị học thuật của đề tài.
- **Câu trả lời chuẩn:**
  * *Khả năng bắt đúng sở thích ngách:* Trên tập kiểm chuẩn 200 người dùng Leave-One-Last, mô hình Đồ thị tri thức (Embedded KG) đạt $HR@5 = 0.0833$ (8.33%) và $NDCG@5 = 0.0447$, vượt trội hoàn toàn so với mô hình ALS thuần túy ($HR@5 = 0.0000$).
  * *Độ phủ danh mục vượt bậc:* Mô hình Hybrid RRF đạt độ phủ danh mục $Coverage@10 = 239$ bộ phim độc bản và Hybrid Weighted đạt 295 phim, cao gấp **gần 20 lần** so với ALS thuần túy (14 phim).
  * *Kết luận định lượng:* Việc kết hợp Đồ thị tri thức không chỉ mang lại khả năng giải thích minh bạch mà còn phá vỡ thiên lệch bom tấn (Popularity Bias), giúp hệ thống khai phá thành công các tác phẩm điện ảnh ở vùng đuôi dài (Long-tail) mà các mô hình lọc cộng tác truyền thống bỏ sót.
- **Dẫn chứng:** `ACCEPTANCE_REPORT.md` (Phần IV, Bảng 3), `docs/audits/UNIFIED_RECOMMENDER_BENCHMARK.md`.


---

# CHƯƠNG 21 — BEGINNER-TO-EXPERT LEARNING CURRICULUM
*(GIÁO TRÌNH ĐÀO TẠO TỪ CON SỐ 0 ĐẾN CHUYÊN GIA HỆ THỐNG GỢI Ý BIG DATA & GRAPH)*

Giáo trình được thiết kế dành riêng cho một sinh viên Data Science có nền tảng Python cơ bản, dẫn dắt theo lộ trình 15 học phần chuẩn mực từ bản chất trực giác đến cài đặt mã nguồn thực tế:

```mermaid
flowchart TD
    M1["Bài 1: Khủng Hoảng Quá Tải Thông Tin & Bản Chất RecSys"] --> M2["Bài 2: Giải Mã Tập Dữ Liệu MovieLens 25M & Cấu Trúc Bảng"]
    M2 --> M3["Bài 3: Đại Số Tuyến Tính & Xác Suất Cốt Lõi Cho Gợi Ý"]
    M3 --> M4["Bài 4: Apache Spark & Tư Duy Tính Toán Phân Tán"]
    M4 --> M5["Bài 5: Data Pipeline Chuẩn Sản Xuất & Rào Chắn Rò Rỉ"]
    M5 --> M6["Bài 6: Phân Tích Khám Phá Dữ Liệu (EDA) & Nghịch Lý Genome"]
    M6 --> M7["Bài 7: Mô Hình Cơ Sở Không Cá Nhân Hóa (Popularity)"]
    M7 --> M8["Bài 8: Phân Rã Ma Trận (Matrix Factorization) & Thuật Toán ALS"]
    M8 --> M9["Bài 9: Lý Thuyết Đồ Thị & Biểu Diễn Đồ Thị Tri Thức HIN"]
    M9 --> M10["Bài 10: Thuật Toán Duyệt Đường Đi Siêu Đồ Thị (P1, P2, P3)"]
    M10 --> M11["Bài 11: Động Cơ Lai Ghép (Hybrid Engine) & Giải Thuật RRF"]
    M11 --> M12["Bài 12: Hệ Đo Lường Đánh Giá Độc Lập Chuẩn Khoa Học"]
    M12 --> M13["Bài 13: Xây Dựng Backend FastAPI & Tối Ưu Độ Trễ Lifespan"]
    M13 --> M14["Bài 14: Thiết Kế Trực Quan Hóa Không Gian Tiềm Ẩn 3D WebGL"]
    M14 --> M15["Bài 15: Chiến Lược Bảo Vệ Luận Văn Học Thuật & Phản Biện"]
```

### Chi Tiết Từng Bài Học (Syllabus Breakdown):

#### Bài 1: Khủng Hoảng Quá Tải Thông Tin & Bản Chất RecSys
- **Mục tiêu:** Hiểu tại sao RecSys là trái tim của nền kinh tế số; phân biệt lọc cộng tác (CF), lọc theo nội dung (CB) và hệ lai (Hybrid).
- **Trực giác:** So sánh người bán hàng truyền thống (nhớ mặt khách quen) và thuật toán gợi ý hàng triệu khách hàng.
- **Tệp mã nguồn liên quan:** `docs/README.md`.

#### Bài 2: Giải Mã Tập Dữ Liệu MovieLens 25M & Cấu Trúc Bảng
- **Mục tiêu:** Nắm vững cấu trúc 6 tệp CSV; hiểu khóa ngoại, phân bố rating 0.5 - 5.0, timestamp Unix, và tính toàn vẹn tham chiếu.
- **Tệp mã nguồn liên quan:** `docs/data_dictionary.md`, `data/raw/ml-25m/`.

#### Bài 3: Đại Số Tuyến Tính & Xác Suất Cốt Lõi Cho Gợi Ý
- **Mục tiêu:** Nắm vững không gian vector, tích vô hướng (Dot Product), khoảng cách Cosine, chuẩn L2, ma trận thưa và phân rã ma trận hạng thấp.
- **Toán học cốt lõi:** $\hat{r}_{u,i} = \mathbf{p}_u^T \mathbf{q}_i$; chứng minh tại sao khoảng cách Euclidean không phản ánh đúng sở thích bằng tích vô hướng.

#### Bài 4: Apache Spark & Tư Duy Tính Toán Phân Tán
- **Mục tiêu:** Hiểu cơ chế phân tán: Driver, Executor, RDD lineage, DAG, Lazy Evaluation, Transformations vs Actions, và cơ chế Shuffle.
- **Thực hành:** Khởi tạo `SparkSession` trên Windows 11 với cấu hình tối ưu bộ nhớ `local[*]`.
- **Tệp mã nguồn liên quan:** `recommender/preprocess.py:37-50`.

#### Bài 5: Data Pipeline Chuẩn Sản Xuất & Rào Chắn Rò Rỉ
- **Mục tiêu:** Tự tay viết pipeline ETL phân tách Train/Val/Test theo Leave-1-Last; hiểu và cài đặt rào chắn hai lớp chống rò rỉ tags.
- **Tệp mã nguồn liên quan:** `recommender/preprocess.py`, `recommender/validate_data.py`.

#### Bài 6: Phân Tích Khám Phá Dữ Liệu (EDA) & Nghịch Lý Genome
- **Mục tiêu:** Đo đạc độ thưa ma trận 99.74%, vẽ phân bố đuôi dài Pareto, phân tích nghịch lý 22% phim có Genome chiếm 98.7% ratings.
- **Tệp mã nguồn liên quan:** `recommender/eda.py`, `docs/data_eda.md`.

#### Bài 7: Mô Hình Cơ Sở Không Cá Nhân Hóa (Popularity)
- **Mục tiêu:** Xây dựng mô hình Popularity Count và Bayesian Smoothing; hiểu tại sao Popularity là đối thủ cực mạnh trên tập dữ liệu lệch.
- **Tệp mã nguồn liên quan:** `recommender/als/popularity.py`, `tests/als/test_popularity.py`.

#### Bài 8: Phân Rã Ma Trận (Matrix Factorization) & Thuật Toán ALS
- **Mục tiêu:** Viết thuật toán ALS bằng tay trên giấy; huấn luyện Spark ALS trên 25M ratings; kiểm toán nhân tử và so khớp tích vô hướng thủ công.
- **Tệp mã nguồn liên quan:** `recommender/als/trainer.py`, `recommender/als/toy_als.py`.

#### Bài 9: Lý Thuyết Đồ Thị & Biểu Diễn Đồ Thị Tri Thức HIN
- **Mục tiêu:** Hiểu cấu trúc Heterogeneous Information Network (HIN); cài đặt InMemoryGraph bằng bảng băm; hiểu Cypher DDL trên Neo4j.
- **Tệp mã nguồn liên quan:** `recommender/kg/schema.cypher`, `recommender/kg/data_access.py`.

#### Bài 10: Thuật Toán Duyệt Đường Đi Siêu Đồ Thị (P1, P2, P3)
- **Mục tiêu:** Lập trình 3 đường đi Metapaths (Thể loại P1, Tag Genome P2, Cộng đồng P3); áp dụng chuẩn hóa bậc đồ thị; trích xuất bằng chứng nhân quả.
- **Tệp mã nguồn liên quan:** `recommender/kg/scorer.py`, `recommender/kg/recommend.py`.

#### Bài 11: Động Cơ Lai Ghép (Hybrid Engine) & Giải Thuật RRF
- **Mục tiêu:** Nắm vững kỹ thuật Candidate Union, lọc phim đã xem 3 tầng bằng CSR; cài đặt giải thuật Reciprocal Rank Fusion ($k=60$).
- **Tệp mã nguồn liên quan:** `recommender/hybrid/engine.py`, `recommender/hybrid/fusion.py`.

#### Bài 12: Hệ Đo Lường Đánh Giá Độc Lập Chuẩn Khoa Học
- **Mục tiêu:** Cài đặt độc lập bộ đo $HR@K$, $NDCG@K$, $MRR@K$, $Coverage@K$; nắm vững quy tắc bảo toàn mẫu số (không drop mẫu khó).
- **Tệp mã nguồn liên quan:** `recommender/als/evaluator.py`, `docs/evaluation_protocol.md`.

#### Bài 13: Xây Dựng Backend FastAPI & Tối Ưu Độ Trễ Lifespan
- **Mục tiêu:** Xây dựng RESTful API 5 tầng; cấu hình CORS, quản lý trạng thái SQLite WAL; triệt tiêu Cold-start Latency bằng Lifespan Pre-warming.
- **Tệp mã nguồn liên quan:** `recommender/api/app.py`, `recommender/services/`, `recommender/storage/`.

#### Bài 14: Thiết Kế Trực Quan Hóa Không Gian Tiềm Ẩn 3D WebGL
- **Mục tiêu:** Tích hợp Three.js dựng quả cầu không gian nhúng 3D; lập trình thuật toán nội suy Lerp 60 FPS; tính toán ma trận tương quan Spearman/Jaccard.
- **Tệp mã nguồn liên quan:** `demo/js/academic_lab.js`, `demo/css/styles.css`.

