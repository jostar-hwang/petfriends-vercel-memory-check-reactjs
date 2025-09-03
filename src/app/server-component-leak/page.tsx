import { CircularObj } from "@/commons/interfaces";
import Link from "next/link";

// 서버사이드 전역 변수들 (메모리 누수 시뮬레이션)
const serverGlobalData: Array<unknown> = [];

const serverCache: Map<string, unknown> = new Map();
const serverStreams: Array<{ id: string; data: unknown; createdAt: Date }> = [];

// 서버에서 메모리 누수를 발생시키는 함수
function createServerMemoryLeak(count: number, dataSize: number) {
  const leakData = [];

  for (let i = 0; i < count; i++) {
    const heavyData = {
      id: `server-leak-${Date.now()}-${i}`,
      timestamp: Date.now(),
      data: new Array(dataSize).fill(0).map((_, index) => ({
        index,
        value: Math.random(),
        string: Math.random().toString(36).substring(2, 15),
        nested: {
          deep: {
            value: Math.random(),
            array: new Array(100).fill(Math.random()),
          },
        },
      })),
      metadata: {
        createdAt: new Date().toISOString(),
        memoryUsage: process.memoryUsage(),
        serverInfo: {
          nodeVersion: process.version,
          platform: process.platform,
          arch: process.arch,
        },
      },
    };

    leakData.push(heavyData);

    // 전역 배열에 추가 (서버 메모리 누수)
    serverGlobalData.push(heavyData);

    // 캐시에도 추가 (서버 캐시 누수)
    serverCache.set(`cache-${i}`, heavyData);

    // 스트림 데이터도 추가
    serverStreams.push({
      id: `stream-${i}`,
      data: heavyData,
      createdAt: new Date(),
    });
  }

  return leakData;
}

// 서버 컴포넌트에서 메모리 누수 발생
export default async function ServerComponentLeakPage() {
  // URL 파라미터에서 설정값 가져오기 (실제로는 searchParams 사용)
  const count = 100; // 기본값
  const dataSize = 1000; // 기본값

  // 서버에서 메모리 누수 발생
  createServerMemoryLeak(count, dataSize);

  // 서버에서 추가 메모리 누수 패턴들
  const circularRefs: unknown[] = [];

  // 순환 참조 객체 생성 (서버 메모리 누수)
  for (let i = 0; i < 10; i++) {
    const circularObj: CircularObj = {
      id: `circular-${i}`,
      data: new Array(1000).fill(Math.random()),
      timestamp: Date.now(),
    };

    circularObj.self = circularObj;
    circularObj.parent = circularObj;
    circularObj.children = [circularObj];

    circularRefs.push(circularObj);
  }

  // 서버에서 큰 문자열 생성 (메모리 누수)
  let serverString = "";
  for (let i = 0; i < 1000; i++) {
    serverString += `Server string data ${i}: ${Math.random()
      .toString(36)
      .substring(2, 15)} `.repeat(10);
  }

  // 서버에서 Buffer 생성 (메모리 누수)
  const serverBuffers: Buffer[] = [];
  for (let i = 0; i < 50; i++) {
    const buffer = Buffer.alloc(10000); // 10KB씩
    buffer.fill(Math.random() * 255);
    serverBuffers.push(buffer);
  }

  const currentMemoryUsage = process.memoryUsage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-purple-600 mb-4">
            🖥️ 서버 컴포넌트 메모리 누수
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            서버사이드 렌더링 과정에서 발생하는 메모리 누수 패턴들
          </p>
          <p className="text-sm text-red-500 font-semibold">
            ⚠️ 이 페이지는 서버에서 메모리 누수를 발생시킵니다!
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 메모리 사용량 정보 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-purple-600 mb-4">
              📊 서버 메모리 사용량
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">RSS (Resident Set Size):</span>
                <span className="font-mono text-sm">
                  {(currentMemoryUsage.rss / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Heap Used:</span>
                <span className="font-mono text-sm">
                  {(currentMemoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Heap Total:</span>
                <span className="font-mono text-sm">
                  {(currentMemoryUsage.heapTotal / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">External:</span>
                <span className="font-mono text-sm">
                  {(currentMemoryUsage.external / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            </div>
          </div>

          {/* 누수 데이터 통계 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-purple-600 mb-4">
              📈 누수 데이터 통계
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">전역 데이터:</span>
                <span className="font-mono text-sm">
                  {serverGlobalData.length}개
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">캐시 데이터:</span>
                <span className="font-mono text-sm">{serverCache.size}개</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">스트림 데이터:</span>
                <span className="font-mono text-sm">
                  {serverStreams.length}개
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">순환 참조:</span>
                <span className="font-mono text-sm">
                  {circularRefs.length}개
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">서버 문자열:</span>
                <span className="font-mono text-sm">
                  {(serverString.length / 1024).toFixed(2)} KB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">서버 버퍼:</span>
                <span className="font-mono text-sm">
                  {serverBuffers.length}개
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 메모리 누수 패턴 설명 */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-purple-600 mb-4">
            🔍 서버 메모리 누수 패턴들
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">
                1. 전역 변수 누적
              </h3>
              <p className="text-sm text-gray-600">
                서버 전역 변수에 데이터를 계속 추가하지만 제거하지 않음
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">2. 캐시 누적</h3>
              <p className="text-sm text-gray-600">
                서버 캐시에 데이터를 계속 저장하지만 만료되지 않음
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">3. 순환 참조</h3>
              <p className="text-sm text-gray-600">
                서버에서 순환 참조 객체를 생성하여 가비지 컬렉션 방해
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">
                4. 큰 데이터 구조
              </h3>
              <p className="text-sm text-gray-600">
                서버에서 큰 문자열, 버퍼, 배열을 생성하여 메모리 사용량 증가
              </p>
            </div>
          </div>
        </div>

        {/* 액션 버튼들 */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <Link
            href="/server-component-leak"
            className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors"
          >
            🔄 페이지 새로고침 (더 많은 누수 발생)
          </Link>
          <Link
            href="/server-action-leak"
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
          >
            ⚡ 서버 액션 테스트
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
            <li>• 이 페이지는 서버에서 실제 메모리 누수를 발생시킵니다</li>
            <li>• 페이지를 새로고침할 때마다 더 많은 메모리가 누적됩니다</li>
            <li>• 서버가 불안정해질 수 있으므로 주의하세요</li>
            <li>• 테스트 후에는 서버를 재시작하는 것을 권장합니다</li>
            <li>• 프로덕션 환경에서는 절대 사용하지 마세요!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
