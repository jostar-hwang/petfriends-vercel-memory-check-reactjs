import Link from "next/link";
import {
  addToServerCache,
  addLargeDataToCache,
  addCircularDataToCache,
  getServerCacheStatus,
  clearServerCache,
  clearAllServerCache,
  simulateCacheAccess,
} from "./actions";

export default async function ServerCacheLeakPage() {
  // 서버 컴포넌트에서 초기 상태 조회
  const initialStatus = await getServerCacheStatus(new FormData());

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-4">
            💾 서버 캐시 메모리 누수
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            서버 캐시에서 발생하는 메모리 누수 패턴들
          </p>
          <p className="text-sm text-red-500 font-semibold">
            ⚠️ 이 페이지는 서버 캐시에서 메모리 누수를 발생시킵니다!
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 현재 캐시 상태 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-blue-600 mb-4">
              📊 현재 서버 캐시 상태
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">캐시 항목 수:</span>
                <span className="font-mono text-sm">
                  {initialStatus.cacheSize}개
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">메타데이터 수:</span>
                <span className="font-mono text-sm">
                  {initialStatus.metadataSize}개
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">총 데이터 크기:</span>
                <span className="font-mono text-sm">
                  {(initialStatus.totalDataSize / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">총 접근 횟수:</span>
                <span className="font-mono text-sm">
                  {initialStatus.totalAccessCount}회
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">카운터:</span>
                <span className="font-mono text-sm">
                  {initialStatus.counter}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Heap Used:</span>
                <span className="font-mono text-sm">
                  {(initialStatus.memoryUsage.heapUsed / 1024 / 1024).toFixed(
                    2
                  )}{" "}
                  MB
                </span>
              </div>
            </div>
          </div>

          {/* 캐시 메모리 누수 패턴들 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-blue-600 mb-4">
              🔍 서버 캐시 메모리 누수 패턴들
            </h2>
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-gray-800">1. 캐시 누적</h3>
                <p className="text-sm text-gray-600">
                  서버 캐시에 데이터를 계속 추가하지만 만료되지 않음
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">
                  2. 큰 데이터 캐싱
                </h3>
                <p className="text-sm text-gray-600">
                  서버 캐시에 큰 문자열, 배열, 객체를 저장
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">
                  3. 순환 참조 캐싱
                </h3>
                <p className="text-sm text-gray-600">
                  서버 캐시에 순환 참조 객체를 저장하여 가비지 컬렉션 방해
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">
                  4. 메타데이터 누적
                </h3>
                <p className="text-sm text-gray-600">
                  캐시 메타데이터가 계속 누적되어 메모리 사용량 증가
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 캐시 조작 버튼들 */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-blue-600 mb-4">
            🎮 서버 캐시 테스트
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <form
              action={async (formData) => {
                "use server";
                await addToServerCache(formData);
              }}
            >
              <button
                type="submit"
                className="w-full bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors"
              >
                📊 일반 캐시 추가
              </button>
            </form>

            <form
              action={async (formData) => {
                "use server";
                await addLargeDataToCache(formData);
              }}
            >
              <button
                type="submit"
                className="w-full bg-orange-500 text-white px-4 py-3 rounded-lg hover:bg-orange-600 transition-colors"
              >
                📦 큰 데이터 캐싱
              </button>
            </form>

            <form
              action={async (formData) => {
                "use server";
                await addCircularDataToCache(formData);
              }}
            >
              <button
                type="submit"
                className="w-full bg-purple-500 text-white px-4 py-3 rounded-lg hover:bg-purple-600 transition-colors"
              >
                🔄 순환 참조 캐싱
              </button>
            </form>
          </div>
        </div>

        {/* 캐시 관리 버튼들 */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-blue-600 mb-4">
            🛠️ 캐시 관리
          </h2>
          <div className="flex flex-wrap gap-4">
            <form
              action={async (formData) => {
                "use server";
                await simulateCacheAccess(formData);
              }}
            >
              <button
                type="submit"
                className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
              >
                🔍 캐시 접근 시뮬레이션
              </button>
            </form>

            <form
              action={async (formData) => {
                "use server";
                await getServerCacheStatus(formData);
              }}
            >
              <button
                type="submit"
                className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors"
              >
                📊 상태 확인
              </button>
            </form>

            <form
              action={async (formData) => {
                "use server";
                await clearServerCache(formData);
              }}
            >
              <button
                type="submit"
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition-colors"
              >
                🗑️ 일부 정리
              </button>
            </form>

            <form
              action={async (formData) => {
                "use server";
                await clearAllServerCache(formData);
              }}
            >
              <button
                type="submit"
                className="bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors"
              >
                ✅ 완전 정리
              </button>
            </form>
          </div>
        </div>

        {/* 네비게이션 */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <Link
            href="/server-component-leak"
            className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors"
          >
            🖥️ 서버 컴포넌트 테스트
          </Link>
          <Link
            href="/server-action-leak"
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
          >
            ⚡ 서버 액션 테스트
          </Link>
          <Link
            href="/server-cache-leak"
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
          >
            🔄 페이지 새로고침
          </Link>
          <Link
            href="/"
            className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors"
          >
            🏠 홈으로 돌아가기
          </Link>
        </div>

        {/* 경고 메시지 */}
        <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-red-800 mb-3">
            ⚠️ 주의사항
          </h3>
          <ul className="text-red-700 space-y-2 text-sm">
            <li>• 이 페이지는 서버 캐시에서 실제 메모리 누수를 발생시킵니다</li>
            <li>• 버튼을 클릭할 때마다 더 많은 캐시 데이터가 누적됩니다</li>
            <li>• 캐시 데이터는 만료되지 않아 계속 메모리를 사용합니다</li>
            <li>• 서버가 불안정해질 수 있으므로 주의하세요</li>
            <li>• 테스트 후에는 서버를 재시작하는 것을 권장합니다</li>
            <li>• 프로덕션 환경에서는 절대 사용하지 마세요!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
