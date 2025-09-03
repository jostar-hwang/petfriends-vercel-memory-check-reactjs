import { CircularObj } from "@/commons/interfaces";
import { NextRequest, NextResponse } from "next/server";

// 전역 변수들 (메모리 누수 시뮬레이션)
const globalDataStore: Map<string, unknown> = new Map();
let globalArray: unknown[] = [];
let globalObject: Record<string, unknown> = {};
const globalSet = new Set();
let globalString = "";
let globalBuffer: Buffer[] = [];

// 순환 참조를 가진 객체들
let circularRefs: unknown[] = [];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const count = parseInt(searchParams.get("count") || "100");
  const size = parseInt(searchParams.get("size") || "1000");

  // 1. Map에 데이터 계속 추가
  for (let i = 0; i < count; i++) {
    const key = `global-key-${Date.now()}-${i}`;
    const value = {
      id: i,
      timestamp: Date.now(),
      data: new Array(size).fill(0).map((_, index) => ({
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
      },
    };

    globalDataStore.set(key, value);
  }

  // 2. 배열에 데이터 계속 추가
  for (let i = 0; i < count; i++) {
    const arrayItem = {
      id: `array-item-${i}`,
      data: new Array(size).fill(Math.random()),
      timestamp: Date.now(),
      string: "x".repeat(1000), // 큰 문자열
    };

    globalArray.push(arrayItem);
  }

  // 3. 객체에 데이터 계속 추가
  for (let i = 0; i < count; i++) {
    const objKey = `obj-key-${i}`;
    globalObject[objKey] = {
      id: i,
      data: new Array(size).fill(0).map(() => Math.random()),
      timestamp: Date.now(),
      nested: {
        deep: {
          value: Math.random(),
          array: new Array(100).fill(Math.random()),
        },
      },
    };
  }

  // 4. Set에 데이터 계속 추가
  for (let i = 0; i < count; i++) {
    const setItem = {
      id: `set-item-${i}`,
      data: new Array(size).fill(Math.random()),
      timestamp: Date.now(),
    };

    globalSet.add(setItem);
  }

  // 5. 문자열 계속 추가
  for (let i = 0; i < count; i++) {
    globalString += `String data ${i}: ${Math.random()
      .toString(36)
      .substring(2, 15)} `.repeat(100);
  }

  // 6. Buffer 계속 추가
  for (let i = 0; i < count; i++) {
    const buffer = Buffer.alloc(size * 4); // 4바이트씩
    buffer.fill(Math.random() * 255);
    globalBuffer.push(buffer);
  }

  // 7. 순환 참조 객체 생성
  for (let i = 0; i < Math.min(count, 10); i++) {
    const circularObj: CircularObj = {
      id: `circular-${i}`,
      data: new Array(size).fill(Math.random()),
      timestamp: Date.now(),
      children: [],
    };

    // 순환 참조 생성
    circularObj.self = circularObj;
    circularObj.parent = circularObj;
    circularObj.children = [circularObj];

    circularRefs.push(circularObj);
  }

  return NextResponse.json({
    message: `${count}개의 데이터가 전역 변수에 추가되었습니다`,
    stats: {
      mapSize: globalDataStore.size,
      arrayLength: globalArray.length,
      objectKeys: Object.keys(globalObject).length,
      setSize: globalSet.size,
      stringLength: globalString.length,
      bufferCount: globalBuffer.length,
      circularRefsCount: circularRefs.length,
    },
    memoryUsage: process.memoryUsage(),
    totalDataSize: {
      map: globalDataStore.size * size,
      array: globalArray.length * size,
      object: Object.keys(globalObject).length * size,
      set: globalSet.size * size,
      string: globalString.length,
      buffer: globalBuffer.length * size * 4,
      circular: circularRefs.length * size,
    },
  });
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  if (action === "clear") {
    // 일부 데이터만 정리 (완전하지 않음)
    const mapKeys = Array.from(globalDataStore.keys()).slice(
      0,
      Math.floor(globalDataStore.size / 2)
    );
    mapKeys.forEach((key) => globalDataStore.delete(key));

    globalArray = globalArray.slice(-Math.floor(globalArray.length / 2));

    const objKeys = Object.keys(globalObject).slice(
      0,
      Math.floor(Object.keys(globalObject).length / 2)
    );
    objKeys.forEach((key) => delete globalObject[key]);

    const setItems = Array.from(globalSet).slice(
      0,
      Math.floor(globalSet.size / 2)
    );
    setItems.forEach((item) => globalSet.delete(item));

    globalString = globalString.slice(-Math.floor(globalString.length / 2));
    globalBuffer = globalBuffer.slice(-Math.floor(globalBuffer.length / 2));
    circularRefs = circularRefs.slice(-Math.floor(circularRefs.length / 2));

    return NextResponse.json({
      message: "일부 전역 데이터가 정리되었습니다 (완전하지 않음)",
      memoryUsage: process.memoryUsage(),
      remainingStats: {
        mapSize: globalDataStore.size,
        arrayLength: globalArray.length,
        objectKeys: Object.keys(globalObject).length,
        setSize: globalSet.size,
        stringLength: globalString.length,
        bufferCount: globalBuffer.length,
        circularRefsCount: circularRefs.length,
      },
    });
  }

  if (action === "clear-all") {
    // 모든 전역 데이터 정리
    globalDataStore.clear();
    globalArray = [];
    globalObject = {};
    globalSet.clear();
    globalString = "";
    globalBuffer = [];
    circularRefs = [];

    return NextResponse.json({
      message: "모든 전역 데이터가 정리되었습니다",
      memoryUsage: process.memoryUsage(),
    });
  }

  if (action === "status") {
    return NextResponse.json({
      stats: {
        mapSize: globalDataStore.size,
        arrayLength: globalArray.length,
        objectKeys: Object.keys(globalObject).length,
        setSize: globalSet.size,
        stringLength: globalString.length,
        bufferCount: globalBuffer.length,
        circularRefsCount: circularRefs.length,
      },
      memoryUsage: process.memoryUsage(),
    });
  }

  return NextResponse.json({
    message: "POST 요청 처리됨",
    availableActions: ["clear", "clear-all", "status"],
    memoryUsage: process.memoryUsage(),
  });
}
