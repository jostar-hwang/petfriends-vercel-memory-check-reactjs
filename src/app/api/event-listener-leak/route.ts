import { NextRequest, NextResponse } from "next/server";
import { EventEmitter } from "events";

// 전역 이벤트 에미터 (메모리 누수 시뮬레이션)
const globalEventEmitter = new EventEmitter();
let listenerCount = 0;
let leakedListeners: Array<{ id: string; listener: (data: unknown) => void }> =
  [];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const count = parseInt(searchParams.get("count") || "100");

  // 이벤트 리스너를 계속 추가하지만 제거하지 않음 (메모리 누수)
  for (let i = 0; i < count; i++) {
    const listenerId = `leaked-listener-${Date.now()}-${i}`;

    // 클로저를 사용하여 메모리 누수 강화
    const leakedListener = (data: unknown) => {
      // 이 리스너는 절대 제거되지 않음
      const heavyObject = {
        id: listenerId,
        timestamp: Date.now(),
        data: data,
        memory: new Array(1000).fill(0).map(() => Math.random()),
        closure: {
          // 클로저로 인한 메모리 누수
          originalData: data,
          processedData: JSON.stringify(data).repeat(100),
          references: new Map(),
        },
      };

      // 전역 배열에 계속 추가 (가비지 컬렉션 방해)
      leakedListeners.push({
        id: listenerId,
        listener: leakedListener,
      });

      console.log(`Leaked listener ${listenerId} executed`);
    };

    // 이벤트 리스너 등록 (제거하지 않음)
    globalEventEmitter.on("memory-leak-event", leakedListener);
    globalEventEmitter.on("another-event", leakedListener);
    globalEventEmitter.on("yet-another-event", leakedListener);

    listenerCount += 3; // 3개 이벤트에 각각 등록
  }

  // 이벤트 발생시켜서 메모리 사용량 증가
  globalEventEmitter.emit("memory-leak-event", {
    message: "Memory leak event",
    timestamp: Date.now(),
    heavyData: new Array(1000).fill(Math.random()),
  });

  return NextResponse.json({
    message: `${count}개의 이벤트 리스너가 추가되었습니다 (제거되지 않음)`,
    totalListeners: listenerCount,
    leakedListenersCount: leakedListeners.length,
    memoryUsage: process.memoryUsage(),
    eventNames: globalEventEmitter.eventNames(),
  });
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  if (action === "clear") {
    // 리스너 제거 시도 (하지만 완전하지 않음)
    globalEventEmitter.removeAllListeners();
    leakedListeners = [];
    listenerCount = 0;

    return NextResponse.json({
      message: "이벤트 리스너가 제거되었습니다 (일부만)",
      memoryUsage: process.memoryUsage(),
    });
  }

  if (action === "trigger") {
    // 이벤트 발생시켜서 메모리 사용량 증가
    const heavyData = new Array(10000).fill(0).map((_, i) => ({
      id: i,
      data: Math.random().toString(36).substring(2, 15),
      timestamp: Date.now(),
    }));

    globalEventEmitter.emit("memory-leak-event", heavyData);
    globalEventEmitter.emit("another-event", heavyData);
    globalEventEmitter.emit("yet-another-event", heavyData);

    return NextResponse.json({
      message: "이벤트가 발생되었습니다",
      dataSize: heavyData.length,
      memoryUsage: process.memoryUsage(),
    });
  }

  return NextResponse.json({
    message: "POST 요청 처리됨",
    availableActions: ["clear", "trigger"],
    memoryUsage: process.memoryUsage(),
  });
}
