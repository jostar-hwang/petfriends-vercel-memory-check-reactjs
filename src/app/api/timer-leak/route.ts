import { NextRequest, NextResponse } from "next/server";

// 전역 타이머 저장소 (메모리 누수 시뮬레이션)
const activeTimers: Set<NodeJS.Timeout> = new Set();
let timerData: Array<{ id: string; data: unknown; createdAt: Date }> = [];
let timerCounter = 0;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const count = parseInt(searchParams.get("count") || "50");
  const interval = parseInt(searchParams.get("interval") || "1000");

  // 타이머를 계속 생성하지만 제거하지 않음 (메모리 누수)
  for (let i = 0; i < count; i++) {
    const timerId = `timer-${Date.now()}-${i}`;

    // setInterval로 무한 반복 타이머 생성
    const timer = setInterval(() => {
      // 각 타이머마다 큰 데이터 객체 생성
      const heavyData = {
        id: timerId,
        timestamp: Date.now(),
        counter: timerCounter++,
        data: new Array(1000).fill(0).map((_, index) => ({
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
        memory: process.memoryUsage(),
      };

      // 전역 배열에 계속 추가 (가비지 컬렉션 방해)
      timerData.push({
        id: timerId,
        data: heavyData,
        createdAt: new Date(),
      });

      // 메모리 사용량이 너무 높아지면 일부 정리 (하지만 완전하지 않음)
      if (timerData.length > 1000) {
        timerData = timerData.slice(-500); // 절반만 제거
      }

      console.log(`Timer ${timerId} executed, data count: ${timerData.length}`);
    }, interval);

    // 타이머를 Set에 저장 (하지만 제거하지 않음)
    activeTimers.add(timer);
  }

  // setTimeout으로도 추가 타이머 생성
  const timeoutTimer = setTimeout(() => {
    const timeoutData = {
      id: "timeout-timer",
      message: "This timeout will never be cleared",
      data: new Array(5000).fill(Math.random()),
      timestamp: Date.now(),
    };

    timerData.push({
      id: "timeout-timer",
      data: timeoutData,
      createdAt: new Date(),
    });

    console.log("Timeout timer executed");
  }, 5000);

  activeTimers.add(timeoutTimer);

  return NextResponse.json({
    message: `${count}개의 타이머가 생성되었습니다 (제거되지 않음)`,
    activeTimersCount: activeTimers.size,
    timerDataCount: timerData.length,
    interval: interval,
    memoryUsage: process.memoryUsage(),
    timerIds: Array.from(activeTimers).map((_, index) => `timer-${index}`),
  });
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  if (action === "clear") {
    // 일부 타이머만 제거 (완전하지 않음)
    const timersToClear = Array.from(activeTimers).slice(
      0,
      Math.floor(activeTimers.size / 2)
    );

    timersToClear.forEach((timer) => {
      clearInterval(timer as NodeJS.Timeout);
      clearTimeout(timer as NodeJS.Timeout);
      activeTimers.delete(timer);
    });

    // 데이터도 일부만 정리
    timerData = timerData.slice(-Math.floor(timerData.length / 2));

    return NextResponse.json({
      message: "일부 타이머가 제거되었습니다 (완전하지 않음)",
      remainingTimers: activeTimers.size,
      remainingData: timerData.length,
      memoryUsage: process.memoryUsage(),
    });
  }

  if (action === "clear-all") {
    // 모든 타이머 제거
    activeTimers.forEach((timer) => {
      clearInterval(timer as NodeJS.Timeout);
      clearTimeout(timer as NodeJS.Timeout);
    });

    activeTimers.clear();
    timerData = [];
    timerCounter = 0;

    return NextResponse.json({
      message: "모든 타이머가 제거되었습니다",
      memoryUsage: process.memoryUsage(),
    });
  }

  if (action === "status") {
    return NextResponse.json({
      activeTimersCount: activeTimers.size,
      timerDataCount: timerData.length,
      memoryUsage: process.memoryUsage(),
      recentData: timerData.slice(-5).map((item) => ({
        id: item.id,
        createdAt: item.createdAt,
        dataSize: JSON.stringify(item.data).length,
      })),
    });
  }

  return NextResponse.json({
    message: "POST 요청 처리됨",
    availableActions: ["clear", "clear-all", "status"],
    memoryUsage: process.memoryUsage(),
  });
}
