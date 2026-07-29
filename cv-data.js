window.CV_ARCHIVE = {
  profile: { name: '이상현', focus: 'Multimodal Emotion Recognition · Speech Recognition' },
  regions: [
    { id: 'village', name: '시작 마을', hint: '연구자의 관심 분야를 만나는 곳', color: '#9b754c' },
    { id: 'career-woods', name: '경력의 숲', hint: '연구 경험의 기억이 잠든 숲', color: '#3e725f' },
    { id: 'project-cave', name: '프로젝트 동굴', hint: '음원과 대화 프로젝트의 기록', color: '#694f78' },
    { id: 'research-library', name: '연구 도서관', hint: '논문과 모델이 보관된 서고', color: '#355b7d' }
  ],
  entries: {
    'deep-machine': { title: 'Deep Machine Lab', period: '2021.03 — 2021.12.31', category: '경력', description: 'Conformer와 BERT를 결합한 Fusion-ConformerBERT 기반 end-to-end 멀티모달 감정인식과 실시간 감정인식기 구현.', tags: ['Fusion-ConformerBERT', 'Conformer', 'BERT'] },
    ministry: { title: '로봇 자연어 인식 및 감정 대화 기술 개발', period: '2017.09 — 2021.11.30', category: '경력', description: '음성·얼굴·텍스트 감정인식과 데이터셋 분석을 수행. FER+, CMU-MOSI, CMU-MOSEI, IEMOCAP을 사용.', tags: ['VGG', 'MTCNN', 'ResNet', 'OpenCV'] },
    'robot-speech': { title: '고려대학교 로봇 음성인식', period: '2017.06 — 2019.08', category: '프로젝트', description: 'AIHub 데이터와 LAS·VGG·Transformer·VAD·Kaldi를 활용한 실시간 한국어·영어 음성인식 데모와 KoGPT-2/RiveScript 챗봇.', tags: ['Kaldi', 'Transformer', 'KoGPT-2'] },
    gcc: { title: 'GCC-PATH / GCC-NMF', period: '2017', category: '프로젝트', description: '네 개 마이크의 교차상관 기반 음원 위치추정과 공간 위치추정을 결합한 음성 분리. SISEC 공개 데이터를 사용.', tags: ['GCC-PATH', 'GCC-NMF', 'Signal Processing'] },
    'fusion-convbert': { title: 'Fusion-ConvBERT', period: 'Sensors · 2020', category: '연구', description: 'CNN과 Audio BERT를 결합한 음성 감정인식 모델 연구.', tags: ['CNN', 'Audio BERT', 'Speech Emotion'] },
    'ieee-access': { title: 'Heterogeneous Feature Unification', period: 'IEEE Access · 2021', category: '연구', description: 'BERT를 이질적 특징 통합에 적용한 멀티모달 감정인식 Fusion Analysis.', tags: ['BERT', 'Multimodal', 'Fusion Analysis'] }
  },
  monsters: [
    { id: 'echo-wisp', name: 'Echo Wisp', type: 'normal', region: 'career-woods', entry: 'deep-machine', color: '#f1c76d', hint: 'Conformer와 BERT의 공명을 감싼 정령' },
    { id: 'feature-moth', name: 'Feature Moth', type: 'fast', region: 'career-woods', entry: 'ministry', color: '#8fc8f0', hint: '여러 감정 신호 사이를 빠르게 오가는 나방' },
    { id: 'kaldi-fox', name: 'Kaldi Fox', type: 'guardian', region: 'project-cave', entry: 'robot-speech', color: '#d88467', hint: '실시간 음성의 길을 지키는 여우' },
    { id: 'wave-cube', name: 'Wave Cube', type: 'rare', region: 'project-cave', entry: 'gcc', color: '#b990dd', hint: '네 개의 마이크를 기억하는 파동 큐브' },
    { id: 'conv-oracle', name: 'Conv Oracle', type: 'rare', region: 'research-library', entry: 'fusion-convbert', color: '#83d0b5', hint: 'CNN과 Audio BERT의 융합을 예언하는 기록자' },
    { id: 'access-sphinx', name: 'Access Sphinx', type: 'boss', region: 'research-library', entry: 'ieee-access', color: '#f08bab', hint: '멀티모달 연구의 마지막 문을 지키는 스핑크스' }
  ]
};
