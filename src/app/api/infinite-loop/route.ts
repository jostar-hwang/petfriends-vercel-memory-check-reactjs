import { NextRequest, NextResponse } from "next/server";

// 전역 변수로 메모리 누수 시뮬레이션
let memoryLeakData: Array<{
  id: number;
  data: Array<{
    index: number;
    timestamp: number;
    randomData: string;
    nested: {
      deep: {
        value: number;
        array: number[];
      };
    };
  }>;
  metadata: {
    createdAt: string;
    memoryUsage: NodeJS.MemoryUsage;
  };
}> = [];
let isRunning = false;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const duration = parseInt(searchParams.get("duration") || "10000"); // 기본 10초

  if (isRunning) {
    return NextResponse.json({
      error: "이미 무한 루프가 실행 중입니다.",
      currentMemoryUsage: process.memoryUsage(),
      dataCount: memoryLeakData.length,
    });
  }

  isRunning = true;

  // 무한 루프로 메모리 누수 발생
  const startTime = Date.now();
  let counter = 0;

  const leakInterval = setInterval(() => {
    // 큰 객체를 계속 생성하여 메모리 누수
    const largeObject = {
      id: counter++,
      data: new Array(10000).fill(0).map((_, i) => ({
        index: i,
        timestamp: Date.now(),
        randomData: Math.random().toString(36).substring(2, 15),
        nested: {
          deep: {
            value: Math.random(),
            array: new Array(1000).fill(Math.random()),
          },
        },
      })),
      metadata: {
        createdAt: new Date().toISOString(),
        memoryUsage: process.memoryUsage(),
      },
    };

    memoryLeakData.push(largeObject);

    // 메모리 사용량이 너무 높아지면 일부 정리 (하지만 완전하지 않음)
    if (memoryLeakData.length > 100) {
      memoryLeakData = memoryLeakData.slice(-50); // 절반만 제거
    }

    // 지정된 시간이 지나면 중단
    if (Date.now() - startTime > duration) {
      clearInterval(leakInterval);
      isRunning = false;
    }
  }, 100); // 100ms마다 실행

  return NextResponse.json({
    message: `${duration / 1000}초 동안 무한 루프 메모리 누수 시작`,
    startTime: new Date().toISOString(),
    duration: duration,
    initialMemoryUsage: process.memoryUsage(),
  });
}

export async function POST() {
  // 메모리 누수 데이터 초기화
  memoryLeakData = [];
  isRunning = false;

  return NextResponse.json({
    message: "메모리 누수 데이터가 초기화되었습니다.",
    memoryUsage: process.memoryUsage(),
  });
}
