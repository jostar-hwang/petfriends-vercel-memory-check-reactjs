import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-red-600 mb-4">
            🚨 메모리 누수 테스트 페이지들
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            다양한 메모리 누수 패턴을 테스트할 수 있는 페이지들입니다.
          </p>
          <p className="text-sm text-red-500 font-semibold">
            ⚠️ 주의: 이 페이지들은 실제 메모리 누수를 발생시킵니다. 테스트
            목적으로만 사용하세요!
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 서버 캐시 메모리 누수 */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
            <h2 className="text-xl font-semibold text-blue-600 mb-3">
              💾 서버 캐시
            </h2>
            <p className="text-gray-600 mb-4">
              서버 캐시에서 발생하는 메모리 누수 패턴들
            </p>
            <Link
              href="/server-cache-leak"
              className="inline-block bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
            >
              테스트하기
            </Link>
          </div>

          {/* 서버 액션 메모리 누수 */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500">
            <h2 className="text-xl font-semibold text-green-600 mb-3">
              ⚡ 서버 액션
            </h2>
            <p className="text-gray-600 mb-4">
              서버 액션에서 발생하는 메모리 누수 패턴들
            </p>
            <Link
              href="/server-action-leak"
              className="inline-block bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
            >
              테스트하기
            </Link>
          </div>

          {/* 서버 컴포넌트 메모리 누수 */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-500">
            <h2 className="text-xl font-semibold text-purple-600 mb-3">
              🖥️ 서버 컴포넌트
            </h2>
            <p className="text-gray-600 mb-4">
              서버 컴포넌트에서 발생하는 메모리 누수 패턴들
            </p>
            <Link
              href="/server-component-leak"
              className="inline-block bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 transition-colors"
            >
              테스트하기
            </Link>
          </div>

          {/* 혼합 메모리 누수 */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-orange-500">
            <h2 className="text-xl font-semibold text-orange-600 mb-3">
              🔥 혼합 패턴
            </h2>
            <p className="text-gray-600 mb-4">
              클라이언트와 서버가 함께 발생시키는 메모리 누수
            </p>
            <Link
              href="/mixed-memory-leak"
              className="inline-block bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition-colors"
            >
              테스트하기
            </Link>
          </div>

          {/* API 테스트 */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-500">
            <h2 className="text-xl font-semibold text-red-600 mb-3">
              🔌 API 엔드포인트
            </h2>
            <p className="text-gray-600 mb-4">
              직접 API 엔드포인트를 테스트할 수 있는 페이지
            </p>
            <Link
              href="/api-test"
              className="inline-block bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
            >
              테스트하기
            </Link>
          </div>

          {/* 모니터링 */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-gray-500">
            <h2 className="text-xl font-semibold text-gray-600 mb-3">
              📊 모니터링
            </h2>
            <p className="text-gray-600 mb-4">
              메모리 사용량을 실시간으로 모니터링
            </p>
            <Link
              href="/monitoring"
              className="inline-block bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
            >
              모니터링하기
            </Link>
          </div>
        </div>

        <div className="mt-12 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-yellow-800 mb-3">
            📋 사용 가이드
          </h3>
          <ul className="text-yellow-700 space-y-2">
            <li>• 각 페이지는 서로 다른 메모리 누수 패턴을 시뮬레이션합니다</li>
            <li>• 브라우저 개발자 도구의 Performance 탭을 열어두세요</li>
            <li>• 메모리 사용량이 급격히 증가하는 것을 관찰할 수 있습니다</li>
            <li>
              • 테스트 후에는 페이지를 새로고침하거나 정리 버튼을 사용하세요
            </li>
            <li>• 프로덕션 환경에서는 절대 사용하지 마세요!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
