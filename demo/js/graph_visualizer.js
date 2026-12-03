/**
 * MoodGraph Mode B: Interactive Knowledge Graph Explorer (vis-network Integration).
 * Trực quan hóa Mạng lưới Đồ thị Tri thức Đa tầng Tương tác (Heterogeneous Knowledge Graph).
 * 
 * Bảng mã màu chuẩn Obsidian Dark Glassmorphism:
 * - User (Khán giả): Vàng Hổ Phách #F59E0B
 * - Liked Movie (Phim Đã Thích): Xanh Cyan #06B6D4
 * - Genre (Thể loại Điện ảnh): Lục Bảo #10B981
 * - Mood/Genome Tag (Thẻ Tâm Trạng Ngữ Nghĩa): Xanh Ngọc #14B8A6
 * - Recommended Movie (Phim Đề Xuất): Tím Thạch Anh #8B5CF6
 */

(function (window) {
  'use strict';

  var KnowledgeGraphVisualizer = {
    // Đối tượng thực thể mạng lưới vis.Network trực quan hóa đồ thị
    network: null,
    // Phần tử DOM chứa khung canvas đồ thị
    container: null,
    // Tập dữ liệu các nút trên đồ thị (vis.DataSet)
    nodesDataSet: null,
    // Tập dữ liệu các cạnh liên kết (vis.DataSet)
    edgesDataSet: null,
    // Mã định danh người dùng thí nghiệm hiện tại
    currentUserId: 'user1',
    // Mã định danh bộ phim ứng viên mục tiêu hiện tại (null = tự chọn Top-1 của tài khoản)
    currentMovieId: null,
    // Bộ dữ liệu đồ thị thô nhận từ REST API hoặc chế độ dự phòng cục bộ
    rawGraphData: null,
    // Mã định danh nút đang được khóa sáng tiêu điểm (Hover Interlock)
    activeHighlightedNodeId: null,

    // Bảng mã màu chuẩn giao diện Obsidian Dark Glassmorphism
    COLORS: {
      USER: '#F59E0B',
      LIKED_MOVIE: '#06B6D4',
      GENRE: '#10B981',
      GENOME_TAG: '#14B8A6',
      RECOMMENDED_MOVIE: '#8B5CF6',
      EDGE_DEFAULT: 'rgba(148, 163, 184, 0.35)',
      EDGE_HIGHLIGHT: '#F59E0B'
    },

    /**
     * Khởi tạo vis-network container
     */
    init: function (containerId) {
      this.container = document.getElementById(containerId || 'vis-graph-container');
      if (!this.container) {
        console.warn('KnowledgeGraphVisualizer: Không tìm thấy container #' + (containerId || 'vis-graph-container'));
        return;
      }

      if (typeof vis === 'undefined') {
        console.warn('KnowledgeGraphVisualizer: Thư viện vis-network chưa sẵn sàng.');
        return;
      }

      // Khởi tạo DataSet
      this.nodesDataSet = new vis.DataSet([]);
      this.edgesDataSet = new vis.DataSet([]);

      var data = {
        nodes: this.nodesDataSet,
        edges: this.edgesDataSet
      };

      // Cấu hình vật lý và giao diện trực quan cao cấp
      var options = {
        nodes: {
          shape: 'dot',
          size: 20,
          font: {
            size: 12,
            color: '#F1F5F9',
            face: 'Inter, system-ui, sans-serif',
            strokeWidth: 3,
            strokeColor: '#0B0F14'
          },
          borderWidth: 2,
          shadow: {
            enabled: true,
            color: 'rgba(0,0,0,0.6)',
            size: 10,
            x: 2,
            y: 2
          }
        },
        edges: {
          width: 2,
          color: {
            color: this.COLORS.EDGE_DEFAULT,
            highlight: this.COLORS.EDGE_HIGHLIGHT,
            hover: '#F59E0B'
          },
          smooth: {
            type: 'continuous',
            roundness: 0.2
          },
          font: {
            size: 10,
            color: '#94A3B8',
            strokeWidth: 2,
            strokeColor: '#0B0F14',
            align: 'middle'
          },
          arrows: {
            to: { enabled: true, scaleFactor: 0.6 }
          }
        },
        physics: {
          enabled: true,
          solver: 'barnesHut',
          barnesHut: {
            gravitationalConstant: -3500,
            centralGravity: 0.3,
            springLength: 120,
            springConstant: 0.04,
            damping: 0.09,
            avoidOverlap: 0.2
          },
          stabilization: {
            iterations: 150,
            updateInterval: 25
          }
        },
        interaction: {
          hover: true,
          tooltipDelay: 100,
          hideEdgesOnDrag: false,
          zoomView: true,
          dragView: true
        }
      };

      this.network = new vis.Network(this.container, data, options);
      this.bindEvents();

      // Nạp đồ thị cho cặp đang chọn.
      this.loadSubgraph(this.currentUserId, this.currentMovieId);
    },

    /**
     * Gắn các sự kiện tương tác: Hover Interlock, Click Focus, Floating Tooltip
     */
    bindEvents: function () {
      var self = this;
      if (!this.network) return;

      // Hover Node: Hiệu ứng Hover Interlock
      this.network.on('hoverNode', function (params) {
        var nodeId = params.node;
        self.highlightConnectedPath(nodeId);
        self.showFloatingTooltip(nodeId, params.pointer.DOM);
      });

      // Blur Node: Hủy hiệu ứng mờ
      this.network.on('blurNode', function () {
        self.resetHighlight();
        self.hideFloatingTooltip();
      });

      // Bắt sự kiện khi rê chuột qua cạnh liên kết trên đồ thị (có thể mở rộng làm nổi bật cạnh)
      this.network.on('hoverEdge', function (params) {
        // Có thể highlight cạnh liên kết nếu cần mở rộng trực quan
      });

      // Click Node: Ghim tiêu điểm
      this.network.on('click', function (params) {
        if (params.nodes.length > 0) {
          var clickedNodeId = params.nodes[0];
          var nodeData = self.nodesDataSet.get(clickedNodeId);
          if (nodeData && (nodeData.type === 'RECOMMENDED_MOVIE' || nodeData.type === 'LIKED_MOVIE')) {
            var mid = nodeData.movieId;
            if (mid && window.MoodGraphApp && typeof window.MoodGraphApp.openMovieDetailModal === 'function') {
              window.MoodGraphApp.openMovieDetailModal(mid);
            }
          }
        }
      });
    },

    /**
     * Chuẩn hóa khóa định danh người dùng sang dạng thống nhất
     */
    resolveUserKey: function (userId) {
      if (userId === 1 || userId === '1' || userId === 'user1') return 'user1';
      if (userId === 2 || userId === '2' || userId === 'user2') return 'user2';
      if (userId === 3 || userId === '3' || userId === 'user3') return 'user3';
      if (userId === 42 || userId === '42' || userId === 'user42' || userId === 'user_cold') return 'user42';
      if (userId === 'live_session' || userId === 9999 || userId === '9999') return 'live_session';
      return 'user1';
    },

    /**
     * Hiển thị hoặc ẩn trạng thái rỗng khi tài khoản chưa có đánh giá
     */
    setEmptyState: function (visible, title, desc) {
      var emptyEl = document.getElementById('vis-graph-empty-state');
      if (!emptyEl) return;
      if (visible) {
        var titleEl = document.getElementById('vis-graph-empty-title');
        var descEl = document.getElementById('vis-graph-empty-desc');
        if (titleEl && title) titleEl.textContent = title;
        if (descEl && desc) descEl.textContent = desc;
        emptyEl.classList.remove('hidden');
      } else {
        emptyEl.classList.add('hidden');
      }
    },

    /**
     * Nạp dữ liệu đồ thị con từ API hoặc dựng trực tiếp từ dữ liệu tài khoản cục bộ
     */
    loadSubgraph: function (userId, movieId) {
      if (userId !== undefined && userId !== null) {
        this.currentUserId = this.resolveUserKey(userId);
      } else {
        this.currentUserId = this.resolveUserKey(this.currentUserId);
      }

      if (movieId === null) {
        this.currentMovieId = null;
      } else if (movieId !== undefined) {
        this.currentMovieId = Number(movieId) || movieId;
      }

      var self = this;
      var userKey = this.currentUserId;

      // Với tài khoản chưa có đánh giá (live_session 0 đánh giá hoặc user42 Cold-Start), không gọi fallback giả lập
      var localCheck = this.buildLocalSubgraph(userKey, this.currentMovieId);
      if (localCheck && localCheck.isEmpty) {
        this.renderGraph(localCheck);
        return;
      }

      var bannerText = document.getElementById('kg-visualizer-meta-title');
      if (bannerText) {
        bannerText.textContent = 'Đang tải cấu trúc đồ thị cho ' + (localCheck.userLabel || userKey) + '...';
      }

      var apiUrl = '/api/lab/graph/subgraph?user_id=' + encodeURIComponent(userKey) +
        (this.currentMovieId ? '&movie_id=' + encodeURIComponent(this.currentMovieId) : '');

      var request = this.requestId = (this.requestId || 0) + 1;
      fetch(apiUrl)
        .then(function (response) {
          if (!response.ok) {
            throw new Error('API returned ' + response.status);
          }
          return response.json();
        })
        .then(function (data) {
          if (request === self.requestId) self.renderGraph(data);
        })
        .catch(function () {
          if (request === self.requestId) {
            self.renderFallbackGraph(userKey, self.currentMovieId);
          }
        });
    },

    /**
     * Kết xuất các nút và cạnh lên vis-network
     */
    renderGraph: function (graphData) {
      if (!graphData) return;

      if (graphData.isEmpty) {
        this.rawGraphData = graphData;
        if (this.nodesDataSet) this.nodesDataSet.clear();
        if (this.edgesDataSet) this.edgesDataSet.clear();
        this.setEmptyState(true, graphData.emptyTitle, graphData.academic_explanation);

        var expEmptyBox = document.getElementById('kg-academic-explanation-text');
        if (expEmptyBox) {
          expEmptyBox.textContent = graphData.academic_explanation;
        }
        var bannerEmpty = document.getElementById('kg-visualizer-meta-title');
        if (bannerEmpty) {
          bannerEmpty.textContent = (graphData.userLabel || 'Tài khoản') + ' • 0 Đánh Giá • Chưa có đồ thị';
        }
        return;
      }

      if (!graphData.nodes) return;
      this.setEmptyState(false);
      this.rawGraphData = graphData;

      var formattedNodes = [];
      var formattedEdges = [];

      for (var i = 0; i < graphData.nodes.length; i++) {
        var n = graphData.nodes[i];
        var size = 18;
        var shape = 'dot';
        var borderWidth = 2;

        if (n.type === 'USER') {
          size = 28;
          shape = 'star';
          borderWidth = 3;
        } else if (n.type === 'RECOMMENDED_MOVIE') {
          size = 24;
          shape = 'diamond';
          borderWidth = 3;
        } else if (n.type === 'LIKED_MOVIE') {
          size = 20;
          shape = 'dot';
        } else if (n.type === 'GENRE') {
          size = 18;
          shape = 'box';
        } else if (n.type === 'GENOME_TAG') {
          size = 16;
          shape = 'hexagon';
        }

        formattedNodes.push({
          id: n.id,
          label: n.label,
          type: n.type,
          color: {
            background: n.color || '#F59E0B',
            border: '#FFFFFF',
            highlight: {
              background: n.color || '#F59E0B',
              border: '#FDE68A'
            }
          },
          size: size,
          shape: shape,
          borderWidth: borderWidth,
          movieId: n.movieId,
          rating: n.rating,
          relevance: n.relevance,
          score: n.score,
          title: n.label + ' (' + n.type + ')'
        });
      }

      for (var j = 0; j < graphData.edges.length; j++) {
        var e = graphData.edges[j];
        var fromId = e.from || e.from_;
        var toId = e.to;
        var width = Math.max(1.5, Math.min(5, (e.weight || 0.5) * 4));

        formattedEdges.push({
          id: 'edge_' + j,
          from: fromId,
          to: toId,
          label: e.label || '',
          weight: e.weight || 1.0,
          type: e.type || '',
          width: width,
          color: {
            color: this.COLORS.EDGE_DEFAULT,
            highlight: this.COLORS.EDGE_HIGHLIGHT
          },
          arrows: { to: { enabled: true, scaleFactor: 0.6 } }
        });
      }

      if (!this.nodesDataSet || !this.edgesDataSet) return;
      this.nodesDataSet.clear();
      this.edgesDataSet.clear();
      this.nodesDataSet.add(formattedNodes);
      this.edgesDataSet.add(formattedEdges);

      // Cập nhật thẻ chú thích học thuật
      var expBox = document.getElementById('kg-academic-explanation-text');
      if (expBox) {
        expBox.textContent = graphData.academic_explanation || 'Được gợi ý dựa trên mạng lưới tri thức.';
      }

      var bannerText = document.getElementById('kg-visualizer-meta-title');
      if (bannerText) {
        var prefix = graphData.userLabel ? (graphData.userLabel + ' • ') : (graphData.illustrative ? 'Đồ thị cục bộ • ' : 'Runtime API · P1/P2 • ');
        bannerText.textContent = prefix + formattedNodes.length + ' Nút • ' + formattedEdges.length + ' Liên Kết';
      }

      // Ổn định và căn giữa góc nhìn
      if (this.network) {
        this.network.fit({ animation: { duration: 800, easingFunction: 'easeInOutQuad' } });
      }
    },

    /**
     * Dựng đồ thị tri thức cá nhân hóa theo đúng lịch sử đánh giá và Top-10 của từng tài khoản
     */
    buildLocalSubgraph: function (userId, movieId) {
      var userKey = this.resolveUserKey(userId);
      var mockData = window.MOCK_DATA || {};
      var catalog = mockData.catalog || [];
      var personas = mockData.presetPersonas || {};

      var findMovie = function (mid) {
        var numId = Number(mid);
        for (var i = 0; i < catalog.length; i++) {
          if (Number(catalog[i].movieId) === numId) return catalog[i];
        }
        return null;
      };

      var userLabel = 'Khán giả #' + userKey;
      var ratingsMap = {};

      if (userKey === 'live_session') {
        userLabel = 'Tài khoản của bạn';
        ratingsMap = (window.MoodGraphState && window.MoodGraphState.userRatings) ? window.MoodGraphState.userRatings : {};
      } else if (userKey === 'user42') {
        userLabel = 'Khán giả #42 (Cold-Start)';
        var p42 = personas.user42 || personas.user_cold;
        ratingsMap = (p42 && p42.initialRatings) ? p42.initialRatings : {};
      } else {
        var persona = personas[userKey];
        if (persona) {
          userLabel = persona.name + ' (#' + (persona.userId || userKey.replace('user', '')) + ')';
          ratingsMap = persona.initialRatings || {};
        }
      }

      var ratedEntries = Object.keys(ratingsMap).map(function (mid) {
        return {
          movieId: Number(mid),
          rating: Number(ratingsMap[mid]),
          movie: findMovie(mid)
        };
      }).filter(function (entry) {
        return !!entry.movie && !isNaN(entry.rating);
      });

      // Nếu tài khoản chưa có đánh giá nào (0 đánh giá) -> Trả về trạng thái rỗng, KHÔNG vẽ đồ thị giả
      if (ratedEntries.length === 0) {
        var isLive = (userKey === 'live_session');
        return {
          isEmpty: true,
          userKey: userKey,
          userLabel: userLabel,
          emptyTitle: isLive ? 'Tài Khoản Của Bạn Chưa Có Đánh Giá Nào' : 'Tài Khoản Cold-Start (0 Đánh Giá)',
          academic_explanation: isLive
            ? 'Tài khoản của bạn hiện có 0 đánh giá. Hãy chấm điểm ít nhất 1 bộ phim ở tab "Trải Nghiệm Điện Ảnh" để hệ thống xây dựng Đồ thị Tri thức cá nhân hóa.'
            : 'Tài khoản ' + userLabel + ' chưa có lịch sử đánh giá phim (0 đánh giá), nên chưa hình thành nút Phim Đã Thích (Liked Movie) để kết nối đường dẫn đồ thị cá nhân hóa.'
        };
      }

      // Sắp xếp các phim đã đánh giá giảm dần theo điểm số, chọn tối đa 2 phim neo
      ratedEntries.sort(function (a, b) {
        return b.rating - a.rating;
      });
      var anchorEntries = ratedEntries.slice(0, 2);
      var anchorIds = {};
      for (var aIdx = 0; aIdx < anchorEntries.length; aIdx++) {
        anchorIds[anchorEntries[aIdx].movieId] = true;
      }

      // Xác định phim đề xuất mục tiêu (nếu có truyền movieId thì ưu tiên, nếu không lấy Top-1 của KG/Hybrid)
      var targetMovie = movieId ? findMovie(movieId) : null;
      var targetScore = 0.892;

      if (!targetMovie || (movieId === null && anchorIds[targetMovie.movieId])) {
        var labRecs = (window.AcademicLab && typeof window.AcademicLab.computeDynamicRecommendationsForLab === 'function')
          ? window.AcademicLab.computeDynamicRecommendationsForLab(userKey)
          : null;
        var kgList = (labRecs && labRecs.top10ByModel && (labRecs.top10ByModel.kg || labRecs.top10ByModel.hybrid_rrf)) || [];
        for (var k = 0; k < kgList.length; k++) {
          if (!anchorIds[Number(kgList[k].movieId)]) {
            targetMovie = findMovie(kgList[k].movieId);
            if (targetMovie) {
              targetScore = typeof kgList[k].score === 'number' ? kgList[k].score : 0.885;
              break;
            }
          }
        }
        if (!targetMovie && kgList.length > 0) {
          targetMovie = findMovie(kgList[0].movieId);
          targetScore = typeof kgList[0].score === 'number' ? kgList[0].score : 0.885;
        }
      }

      if (!targetMovie) {
        for (var c = 0; c < catalog.length; c++) {
          if (!anchorIds[catalog[c].movieId]) {
            targetMovie = catalog[c];
            break;
          }
        }
      }
      if (!targetMovie) {
        targetMovie = anchorEntries[0].movie;
      }

      var targetGenres = Array.isArray(targetMovie.genres) ? targetMovie.genres : [];
      var targetTags = Array.isArray(targetMovie.moodTags) ? targetMovie.moodTags : [];

      // Tìm cầu nối Thể loại (P1) và Tâm trạng/Genome Tag (P2) giữa phim đã thích và phim đề xuất
      var sharedGenres = [];
      var sharedTags = [];
      var seenGenres = {};
      var seenTags = {};

      for (var i = 0; i < anchorEntries.length; i++) {
        var am = anchorEntries[i].movie;
        var aGenres = Array.isArray(am.genres) ? am.genres : [];
        var aTags = Array.isArray(am.moodTags) ? am.moodTags : [];

        for (var g = 0; g < aGenres.length; g++) {
          if (targetGenres.indexOf(aGenres[g]) !== -1 && !seenGenres[aGenres[g]]) {
            seenGenres[aGenres[g]] = true;
            sharedGenres.push(aGenres[g]);
          }
        }
        for (var t = 0; t < aTags.length; t++) {
          if (targetTags.indexOf(aTags[t]) !== -1 && !seenTags[aTags[t]]) {
            seenTags[aTags[t]] = true;
            sharedTags.push(aTags[t]);
          }
        }
      }

      // Nếu không có thể loại hoặc tag giao trực tiếp, bổ sung đặc trưng nổi bật của phim đề xuất/đã thích
      if (sharedGenres.length === 0) {
        for (var tg = 0; tg < targetGenres.length && sharedGenres.length < 2; tg++) {
          if (!seenGenres[targetGenres[tg]]) {
            seenGenres[targetGenres[tg]] = true;
            sharedGenres.push(targetGenres[tg]);
          }
        }
      } else {
        sharedGenres = sharedGenres.slice(0, 2);
      }

      if (sharedTags.length === 0) {
        for (var tt = 0; tt < targetTags.length && sharedTags.length < 2; tt++) {
          if (!seenTags[targetTags[tt]]) {
            seenTags[targetTags[tt]] = true;
            sharedTags.push(targetTags[tt]);
          }
        }
        if (sharedTags.length === 0 && anchorEntries[0].movie.moodTags) {
          sharedTags = anchorEntries[0].movie.moodTags.slice(0, 2);
        }
      } else {
        sharedTags = sharedTags.slice(0, 2);
      }

      var nodes = [
        { id: 'user_' + userKey, label: userLabel, type: 'USER', color: this.COLORS.USER }
      ];
      var edges = [];

      var targetNodeId = 'cand_' + targetMovie.movieId;
      nodes.push({
        id: targetNodeId,
        label: targetMovie.title || targetMovie.cleanTitle,
        type: 'RECOMMENDED_MOVIE',
        movieId: targetMovie.movieId,
        score: Number(targetScore.toFixed(3)),
        color: this.COLORS.RECOMMENDED_MOVIE
      });

      for (var ai = 0; ai < anchorEntries.length; ai++) {
        var entry = anchorEntries[ai];
        var likedNodeId = 'liked_' + entry.movieId;
        nodes.push({
          id: likedNodeId,
          label: entry.movie.title || entry.movie.cleanTitle,
          type: 'LIKED_MOVIE',
          movieId: entry.movieId,
          rating: entry.rating,
          color: this.COLORS.LIKED_MOVIE
        });
        edges.push({
          from: 'user_' + userKey,
          to: likedNodeId,
          label: 'Đã thích (' + entry.rating.toFixed(1) + '★)',
          weight: Math.max(0.5, entry.rating / 5.0),
          type: 'RATED'
        });
      }

      // Kết nối các nút Thể loại (P1)
      for (var gi = 0; gi < sharedGenres.length; gi++) {
        var gName = sharedGenres[gi];
        var gNodeId = 'genre_' + gi;
        nodes.push({ id: gNodeId, label: gName, type: 'GENRE', color: this.COLORS.GENRE });

        var linkedAnyAnchorGenre = false;
        for (var ag = 0; ag < anchorEntries.length; ag++) {
          var agList = anchorEntries[ag].movie.genres || [];
          if (agList.indexOf(gName) !== -1) {
            edges.push({
              from: 'liked_' + anchorEntries[ag].movieId,
              to: gNodeId,
              label: 'Thể loại',
              weight: 0.75,
              type: 'HAS_GENRE'
            });
            linkedAnyAnchorGenre = true;
          }
        }
        if (!linkedAnyAnchorGenre && anchorEntries.length > 0) {
          edges.push({
            from: 'liked_' + anchorEntries[0].movieId,
            to: gNodeId,
            label: 'Liên đới P1',
            weight: 0.55,
            type: 'HAS_GENRE'
          });
        }
        edges.push({
          from: gNodeId,
          to: targetNodeId,
          label: 'Đồng thể loại',
          weight: 0.78,
          type: 'HAS_GENRE'
        });
      }

      // Kết nối các nút Tâm trạng / Genome Tag (P2)
      for (var ti = 0; ti < sharedTags.length; ti++) {
        var tName = sharedTags[ti];
        var tNodeId = 'tag_' + ti;
        var relScore = (0.92 - ti * 0.05).toFixed(2);
        nodes.push({ id: tNodeId, label: tName, type: 'GENOME_TAG', relevance: Number(relScore), color: this.COLORS.GENOME_TAG });

        var linkedAnyAnchorTag = false;
        for (var at = 0; at < anchorEntries.length; at++) {
          var atList = anchorEntries[at].movie.moodTags || [];
          if (atList.indexOf(tName) !== -1) {
            edges.push({
              from: 'liked_' + anchorEntries[at].movieId,
              to: tNodeId,
              label: 'rel = ' + relScore,
              weight: Number(relScore),
              type: 'HAS_TAG'
            });
            linkedAnyAnchorTag = true;
          }
        }
        if (!linkedAnyAnchorTag && anchorEntries.length > 0) {
          edges.push({
            from: 'liked_' + anchorEntries[0].movieId,
            to: tNodeId,
            label: 'Ngữ nghĩa P2',
            weight: 0.65,
            type: 'HAS_TAG'
          });
        }
        edges.push({
          from: tNodeId,
          to: targetNodeId,
          label: 'rel = ' + (Number(relScore) - 0.04).toFixed(2),
          weight: Number(relScore) - 0.04,
          type: 'HAS_TAG'
        });
      }

      var likedNames = anchorEntries.map(function (e) { return e.movie.cleanTitle || e.movie.title; }).join(', ');
      var genreDesc = sharedGenres.length > 0 ? sharedGenres.join(', ') : 'Đa thể loại';
      var tagDesc = sharedTags.length > 0 ? sharedTags.join(', ') : 'Ngữ nghĩa điện ảnh';

      return {
        isEmpty: false,
        illustrative: true,
        userKey: userKey,
        userLabel: userLabel,
        nodes: nodes,
        edges: edges,
        academic_explanation: userLabel + ' đã đánh giá cao "' + likedNames + '". Đồ thị kết nối sang đề xuất "' + (targetMovie.title || targetMovie.cleanTitle) + '" qua Metapath P1 (Thể loại: ' + genreDesc + ') và P2 (Tâm trạng/Tags: ' + tagDesc + ').'
      };
    },

    /**
     * Dữ liệu dự phòng cục bộ khi chạy Demo không có Backend API
     */
    renderFallbackGraph: function (userId, movieId) {
      var graphData = this.buildLocalSubgraph(userId, movieId);
      this.renderGraph(graphData);
    },

    /**
     * Hiệu ứng Hover Interlock: Sáng bừng chuỗi liên kết và làm mờ các nút khác
     */
    highlightConnectedPath: function (nodeId) {
      if (!this.network || !this.nodesDataSet || !this.edgesDataSet) return;

      var connectedNodes = this.network.getConnectedNodes(nodeId);
      var connectedEdges = this.network.getConnectedEdges(nodeId);

      var activeNodeSet = {};
      activeNodeSet[nodeId] = true;
      for (var i = 0; i < connectedNodes.length; i++) {
        activeNodeSet[connectedNodes[i]] = true;
      }

      var activeEdgeSet = {};
      for (var j = 0; j < connectedEdges.length; j++) {
        activeEdgeSet[connectedEdges[j]] = true;
      }

      // Cập nhật độ đậm nhạt (opacity)
      var allNodes = this.nodesDataSet.get();
      var nodeUpdates = [];
      for (var k = 0; k < allNodes.length; k++) {
        var n = allNodes[k];
        if (activeNodeSet[n.id]) {
          nodeUpdates.push({ id: n.id, opacity: 1.0 });
        } else {
          nodeUpdates.push({ id: n.id, opacity: 0.2 });
        }
      }
      this.nodesDataSet.update(nodeUpdates);

      var allEdges = this.edgesDataSet.get();
      var edgeUpdates = [];
      for (var m = 0; m < allEdges.length; m++) {
        var e = allEdges[m];
        if (activeEdgeSet[e.id]) {
          edgeUpdates.push({
            id: e.id,
            color: { color: this.COLORS.EDGE_HIGHLIGHT, opacity: 1.0 },
            width: e.width + 1.5
          });
        } else {
          edgeUpdates.push({
            id: e.id,
            color: { color: 'rgba(100, 116, 139, 0.15)', opacity: 0.15 }
          });
        }
      }
      this.edgesDataSet.update(edgeUpdates);
    },

    /**
     * Khôi phục trạng thái ban đầu sau khi rê chuột ra ngoài
     */
    resetHighlight: function () {
      if (!this.nodesDataSet || !this.edgesDataSet) return;

      var allNodes = this.nodesDataSet.get();
      var nodeUpdates = allNodes.map(function (n) {
        return { id: n.id, opacity: 1.0 };
      });
      this.nodesDataSet.update(nodeUpdates);

      var allEdges = this.edgesDataSet.get();
      var edgeUpdates = allEdges.map(function (e) {
        return {
          id: e.id,
          color: { color: 'rgba(148, 163, 184, 0.35)', opacity: 1.0 },
          width: Math.max(1.5, Math.min(5, (e.weight || 0.5) * 4))
        };
      });
      this.edgesDataSet.update(edgeUpdates);
    },

    /**
     * Hiển thị Tooltip kính quang học nổi
     */
    showFloatingTooltip: function (nodeId, domPos) {
      var tooltip = document.getElementById('vis-graph-floating-tooltip');
      if (!tooltip) return;

      var node = this.nodesDataSet.get(nodeId);
      if (!node) return;

      var titleEl = document.getElementById('vis-tooltip-title');
      var typeEl = document.getElementById('vis-tooltip-type');
      var detailsEl = document.getElementById('vis-tooltip-details');

      if (titleEl) titleEl.textContent = node.label;
      if (typeEl) {
        typeEl.textContent = node.type;
        typeEl.style.color = node.color ? (node.color.background || node.color) : '#F59E0B';
      }

      if (detailsEl) {
        var html = '';
        if (node.type === 'USER') {
          html = 'Nguồn phát sở thích tích cực (Anchor User). Đã ghi nhận lịch sử tương tác.';
        } else if (node.type === 'RECOMMENDED_MOVIE') {
          html = 'Tác phẩm được đề xuất hàng đầu bởi dung hợp Metapaths P1 (Thể loại) và P2 (Genome).';
        } else if (node.type === 'LIKED_MOVIE') {
          html = 'Phim bạn từng đánh giá <strong>' + (node.rating || 5.0) + '★</strong> trong lịch sử huấn luyện.';
        } else if (node.type === 'GENRE') {
          html = 'Nút cầu nối thể loại điện ảnh (Metapath P1).';
        } else if (node.type === 'GENOME_TAG') {
          html = 'Đặc trưng ngữ nghĩa tâm trạng (Metapath P2). Độ liên quan: <strong>' + (node.relevance || 0.9) + '</strong>.';
        }
        detailsEl.innerHTML = html;
      }

      // Định vị tooltip
      var rect = this.container.getBoundingClientRect();
      var x = domPos.x + 15;
      var y = domPos.y + 15;

      if (x + 260 > rect.width) x = domPos.x - 270;
      if (y + 140 > rect.height) y = domPos.y - 150;

      tooltip.style.left = x + 'px';
      tooltip.style.top = y + 'px';
      tooltip.classList.remove('hidden');
    },

    /**
     * Ẩn tooltip kính quang học nổi khi con trỏ chuột rời khỏi phạm vi nút trên đồ thị.
     */
    hideFloatingTooltip: function () {
      var tooltip = document.getElementById('vis-graph-floating-tooltip');
      if (tooltip) tooltip.classList.add('hidden');
    },

    /**
     * Tiện ích công khai: Chuyển tiêu điểm đồ thị tri thức sang một bộ phim ứng viên cụ thể khi người dùng click từ danh sách Top-10.
     * @param {number|string} movieId - Mã định danh bộ phim ứng viên
     * @param {string} [title] - Tên bộ phim ứng viên (tùy chọn)
     */
    focusCandidate: function (movieId, title) {
      this.loadSubgraph(this.currentUserId, movieId);
    },

    /**
     * Điều chỉnh lại góc nhìn camera bao quát toàn bộ cấu trúc mạng lưới đồ thị với hiệu ứng hoạt ảnh chuyển động mượt mà.
     */
    resetCamera: function () {
      if (this.network) {
        this.network.fit({ animation: { duration: 600, easingFunction: 'easeInOutQuad' } });
      }
    }
  };

  window.KnowledgeGraphVisualizer = KnowledgeGraphVisualizer;

})(window);
