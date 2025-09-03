import { NextRequest, NextResponse } from "next/server";

// 전역 변수로 클로저 누수 시뮬레이션
let closureFunctions: Array<() => void> = [];
let closureData: Array<{ id: string; data: unknown; createdAt: Date }> = [];
let closureCounter = 0;

// 클로저를 생성하는 함수
function createClosureLeak(id: string, dataSize: number) {
  // 외부 변수에 접근하는 클로저
  const outerVariable = {
    id: id,
    timestamp: Date.now(),
    largeData: new Array(dataSize).fill(0).map((_, i) => ({
      index: i,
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
    },
  };

  // 클로저 함수 반환 (외부 변수를 참조)
  return function () {
    // 클로저 내부에서 외부 변수 사용
    const result = {
      id: outerVariable.id,
      timestamp: outerVariable.timestamp,
      data: outerVariable.largeData,
      processed: outerVariable.largeData.map((item) => ({
        ...item,
        processed: true,
        processedAt: Date.now(),
      })),
      metadata: outerVariable.metadata,
    };

    // 전역 배열에 결과 추가 (메모리 누수)
    closureData.push({
      id: `closure-result-${closureCounter++}`,
      data: result,
      createdAt: new Date(),
    });

    console.log(`Closure ${id} executed, data count: ${closureData.length}`);
    return result;
  };
}

// 중첩된 클로저 생성
function createNestedClosureLeak(id: string, depth: number) {
  const outerData = new Array(1000).fill(Math.random());

  function createInnerClosure(level: number) {
    const levelData = new Array(100).fill(Math.random());

    if (level > 0) return createInnerClosure(level - 1);
    // 가장 깊은 클로저에서 모든 외부 변수 참조
    return function () {
      const result = {
        id: id,
        depth: depth,
        outerData: outerData,
        levelData: levelData,
        timestamp: Date.now(),
        memory: process.memoryUsage(),
      };

      closureData.push({
        id: `nested-closure-${closureCounter++}`,
        data: result,
        createdAt: new Date(),
      });

      return result;
    };
  }

  return createInnerClosure(depth);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const count = parseInt(searchParams.get("count") || "50");
  const dataSize = parseInt(searchParams.get("dataSize") || "1000");
  const depth = parseInt(searchParams.get("depth") || "5");

  // 1. 일반 클로저 생성
  for (let i = 0; i < count; i++) {
    const closureId = `closure-${Date.now()}-${i}`;
    const closureFunction = createClosureLeak(closureId, dataSize);

    // 클로저 함수를 전역 배열에 저장 (메모리 누수)
    closureFunctions.push(closureFunction);
  }

  // 2. 중첩된 클로저 생성
  for (let i = 0; i < Math.min(count, 10); i++) {
    const nestedId = `nested-${Date.now()}-${i}`;
    const nestedClosure = createNestedClosureLeak(nestedId, depth);

    closureFunctions.push(nestedClosure);
  }

  // 3. 클로저 실행하여 메모리 사용량 증가
  const executionCount = Math.min(closureFunctions.length, 20);
  for (let i = 0; i < executionCount; i++) {
    try {
      closureFunctions[i]();
    } catch (error) {
      console.error("Closure execution error:", error);
    }
  }

  return NextResponse.json({
    message: `${count}개의 클로저가 생성되었습니다`,
    stats: {
      closureFunctionsCount: closureFunctions.length,
      closureDataCount: closureData.length,
      dataSize: dataSize,
      depth: depth,
    },
    memoryUsage: process.memoryUsage(),
    executionCount: executionCount,
  });
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  if (action === "execute") {
    const count = parseInt(searchParams.get("count") || "10");

    // 클로저 실행하여 메모리 사용량 증가
    const executionCount = Math.min(closureFunctions.length, count);
    const results = [];

    for (let i = 0; i < executionCount; i++) {
      try {
        const result = closureFunctions[i]();
        results.push({
          index: i,
          executed: true,
          resultSize: JSON.stringify(result).length,
        });
      } catch (error) {
        results.push({
          index: i,
          executed: false,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    return NextResponse.json({
      message: `${executionCount}개의 클로저가 실행되었습니다`,
      results: results,
      memoryUsage: process.memoryUsage(),
      closureDataCount: closureData.length,
    });
  }

  if (action === "clear") {
    // 일부 클로저만 정리 (완전하지 않음)
    const clearCount = Math.floor(closureFunctions.length / 2);
    closureFunctions = closureFunctions.slice(clearCount);

    const dataClearCount = Math.floor(closureData.length / 2);
    closureData = closureData.slice(dataClearCount);

    return NextResponse.json({
      message: "일부 클로저가 정리되었습니다 (완전하지 않음)",
      remainingClosures: closureFunctions.length,
      remainingData: closureData.length,
      memoryUsage: process.memoryUsage(),
    });
  }

  if (action === "clear-all") {
    // 모든 클로저 정리
    closureFunctions = [];
    closureData = [];
    closureCounter = 0;

    return NextResponse.json({
      message: "모든 클로저가 정리되었습니다",
      memoryUsage: process.memoryUsage(),
    });
  }

  if (action === "status") {
    return NextResponse.json({
      stats: {
        closureFunctionsCount: closureFunctions.length,
        closureDataCount: closureData.length,
        closureCounter: closureCounter,
      },
      memoryUsage: process.memoryUsage(),
      recentData: closureData.slice(-5).map((item) => ({
        id: item.id,
        createdAt: item.createdAt,
        dataSize: JSON.stringify(item.data).length,
      })),
    });
  }

  return NextResponse.json({
    message: "POST 요청 처리됨",
    availableActions: ["execute", "clear", "clear-all", "status"],
    memoryUsage: process.memoryUsage(),
  });
}
