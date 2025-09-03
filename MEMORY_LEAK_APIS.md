# 메모리 누수 테스트 API들

이 프로젝트는 다양한 메모리 누수 패턴을 시뮬레이션하는 API 엔드포인트들을 포함합니다. **주의: 이 API들은 실제 메모리 누수를 발생시키므로 프로덕션 환경에서 사용하지 마세요.**

## API 엔드포인트들

### 1. 무한 루프 메모리 누수 (`/api/infinite-loop`)

**GET** - 무한 루프로 메모리 누수 발생

- `duration`: 실행 시간 (밀리초, 기본값: 10000)
- 예: `GET /api/infinite-loop?duration=5000`

**POST** - 메모리 누수 데이터 초기화

### 2. 이벤트 리스너 누수 (`/api/event-listener-leak`)

**GET** - 이벤트 리스너를 계속 추가하지만 제거하지 않음

- `count`: 추가할 리스너 수 (기본값: 100)
- 예: `GET /api/event-listener-leak?count=200`

**POST** - 이벤트 리스너 관리

- `action=clear`: 일부 리스너 제거
- `action=trigger`: 이벤트 발생시켜 메모리 사용량 증가

### 3. 타이머 누수 (`/api/timer-leak`)

**GET** - 타이머를 계속 생성하지만 제거하지 않음

- `count`: 생성할 타이머 수 (기본값: 50)
- `interval`: 타이머 간격 (밀리초, 기본값: 1000)
- 예: `GET /api/timer-leak?count=100&interval=500`

**POST** - 타이머 관리

- `action=clear`: 일부 타이머 제거
- `action=clear-all`: 모든 타이머 제거
- `action=status`: 현재 상태 확인

### 4. 전역 변수 누적 (`/api/global-var-leak`)

**GET** - 전역 변수에 데이터를 계속 추가

- `count`: 추가할 데이터 수 (기본값: 100)
- `size`: 각 데이터의 크기 (기본값: 1000)
- 예: `GET /api/global-var-leak?count=200&size=2000`

**POST** - 전역 변수 관리

- `action=clear`: 일부 데이터 정리
- `action=clear-all`: 모든 데이터 정리
- `action=status`: 현재 상태 확인

### 5. 클로저 메모리 누수 (`/api/closure-leak`)

**GET** - 클로저를 생성하여 메모리 누수 발생

- `count`: 생성할 클로저 수 (기본값: 50)
- `dataSize`: 각 클로저의 데이터 크기 (기본값: 1000)
- `depth`: 중첩 클로저 깊이 (기본값: 5)
- 예: `GET /api/closure-leak?count=100&dataSize=2000&depth=10`

**POST** - 클로저 관리

- `action=execute`: 클로저 실행
- `action=clear`: 일부 클로저 정리
- `action=clear-all`: 모든 클로저 정리
- `action=status`: 현재 상태 확인

### 6. 스트림 누수 (`/api/stream-leak`)

**GET** - 스트림을 생성하지만 소비하지 않음

- `count`: 생성할 스트림 수 (기본값: 10)
- `dataSize`: 각 스트림의 데이터 크기 (기본값: 1000)
- 예: `GET /api/stream-leak?count=20&dataSize=2000`

**POST** - 스트림 관리

- `action=trigger`: 스트림에 데이터 푸시
- `action=clear`: 일부 스트림 정리
- `action=clear-all`: 모든 스트림 정리
- `action=status`: 현재 상태 확인

## 사용 예시

### 1. 메모리 누수 발생시키기

```bash
# 무한 루프로 5초간 메모리 누수
curl "http://localhost:3000/api/infinite-loop?duration=5000"

# 이벤트 리스너 200개 추가
curl "http://localhost:3000/api/event-listener-leak?count=200"

# 타이머 100개 생성 (500ms 간격)
curl "http://localhost:3000/api/timer-leak?count=100&interval=500"
```

### 2. 메모리 사용량 모니터링

```bash
# 현재 상태 확인
curl -X POST "http://localhost:3000/api/timer-leak?action=status"
curl -X POST "http://localhost:3000/api/global-var-leak?action=status"
```

### 3. 메모리 정리

```bash
# 일부 정리 (완전하지 않음)
curl -X POST "http://localhost:3000/api/timer-leak?action=clear"

# 완전 정리
curl -X POST "http://localhost:3000/api/timer-leak?action=clear-all"
```

## 메모리 누수 패턴들

1. **무한 루프**: 계속해서 큰 객체를 생성하여 메모리 사용량 증가
2. **이벤트 리스너 누수**: 리스너를 추가하지만 제거하지 않음
3. **타이머 누수**: setInterval/setTimeout을 정리하지 않음
4. **전역 변수 누적**: 전역 변수에 데이터를 계속 추가
5. **클로저 누수**: 클로저가 외부 변수를 참조하여 가비지 컬렉션 방해
6. **스트림 누수**: 스트림을 생성하지만 소비하지 않음

## 주의사항

- 이 API들은 **테스트 목적으로만** 사용하세요
- 프로덕션 환경에서 절대 사용하지 마세요
- 메모리 사용량이 급격히 증가할 수 있습니다
- 서버가 불안정해질 수 있으므로 주의하세요
- 테스트 후에는 반드시 정리 API를 호출하세요

## 모니터링

메모리 사용량을 모니터링하려면:

1. 브라우저 개발자 도구의 Performance 탭 사용
2. Node.js 프로세스 모니터링 도구 사용
3. 각 API의 응답에 포함된 `memoryUsage` 정보 확인
