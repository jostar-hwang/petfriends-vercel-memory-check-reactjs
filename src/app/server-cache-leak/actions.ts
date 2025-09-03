"use server";

import { CircularObj } from "@/commons/interfaces";

// 서버 캐시 메모리 누수 시뮬레이션
const serverCache = new Map<string, unknown>();
const serverCacheMetadata = new Map<
  string,
  { createdAt: Date; size: number; accessCount: number }
>();
let cacheCounter = 0;

// 서버 캐시에 데이터를 계속 추가하는 함수
export async function addToServerCache(formData: FormData) {
  const keyPrefix = (formData.get("keyPrefix") as string) || "cache-item";
  const count = parseInt(formData.get("count") as string) || 100;
  const dataSize = parseInt(formData.get("dataSize") as string) || 1000;
  const addedKeys: string[] = [];

  for (let i = 0; i < count; i++) {
    const key = `${keyPrefix}-${Date.now()}-${i}`;

    // 큰 데이터 객체 생성
    const cacheData = {
      id: key,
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

    // 캐시에 추가 (메모리 누수)
    serverCache.set(key, cacheData);

    // 메타데이터도 추가
    serverCacheMetadata.set(key, {
      createdAt: new Date(),
      size: JSON.stringify(cacheData).length,
      accessCount: 0,
    });

    addedKeys.push(key);
    cacheCounter++;
  }

  return {
    success: true,
    message: `${count}개의 항목이 서버 캐시에 추가되었습니다`,
    addedKeys: addedKeys.slice(0, 5), // 처음 5개만 반환
    totalCacheSize: serverCache.size,
    totalMetadataSize: serverCacheMetadata.size,
    memoryUsage: process.memoryUsage(),
  };
}

// 서버 캐시에서 데이터를 조회하는 함수 (캐시 히트 시뮬레이션)
export async function getFromServerCache(formData: FormData) {
  const key = formData.get("key") as string;
  const data = serverCache.get(key);
  const metadata = serverCacheMetadata.get(key);

  if (data && metadata) {
    // 접근 횟수 증가
    metadata.accessCount++;

    return {
      success: true,
      data: data,
      metadata: {
        ...metadata,
        lastAccessed: new Date(),
      },
      memoryUsage: process.memoryUsage(),
    };
  }

  return {
    success: false,
    message: "캐시에서 데이터를 찾을 수 없습니다",
    memoryUsage: process.memoryUsage(),
  };
}

// 서버 캐시에 큰 데이터를 추가하는 함수
export async function addLargeDataToCache(formData: FormData) {
  const largeData = [];

  // 큰 문자열 생성
  let largeString = "";
  for (let i = 0; i < 50000; i++) {
    largeString += `Large cache string ${i}: ${Math.random()
      .toString(36)
      .substring(2, 15)} `.repeat(5);
  }

  // 큰 배열 생성
  const largeArray = new Array(10000).fill(0).map((_, i) => ({
    index: i,
    value: Math.random(),
    string: Math.random().toString(36).substring(2, 15),
    nested: {
      deep: {
        value: Math.random(),
        array: new Array(100).fill(Math.random()),
      },
    },
  }));

  // 큰 객체 생성
  const largeObject = {
    id: `large-cache-${Date.now()}`,
    string: largeString,
    array: largeArray,
    timestamp: Date.now(),
    memoryUsage: process.memoryUsage(),
  };

  const key = `large-data-${Date.now()}`;

  // 캐시에 추가
  serverCache.set(key, largeObject);
  serverCacheMetadata.set(key, {
    createdAt: new Date(),
    size: JSON.stringify(largeObject).length,
    accessCount: 0,
  });

  cacheCounter++;

  return {
    success: true,
    message: "큰 데이터가 서버 캐시에 추가되었습니다",
    key: key,
    stringLength: largeString.length,
    arrayLength: largeArray.length,
    totalSize: JSON.stringify(largeObject).length,
    memoryUsage: process.memoryUsage(),
  };
}

// 서버 캐시에 순환 참조 데이터를 추가하는 함수
export async function addCircularDataToCache(formData: FormData) {
  const circularData = [];

  for (let i = 0; i < 50; i++) {
    const circularObj: CircularObj = {
      id: `circular-cache-${i}`,
      data: new Array(1000).fill(Math.random()),
      timestamp: Date.now(),
    };

    // 순환 참조 생성
    circularObj.self = circularObj;
    circularObj.parent = circularObj;
    circularObj.children = [circularObj];

    circularData.push(circularObj);
  }

  const key = `circular-data-${Date.now()}`;

  // 캐시에 추가
  serverCache.set(key, circularData);
  serverCacheMetadata.set(key, {
    createdAt: new Date(),
    size: JSON.stringify(circularData).length,
    accessCount: 0,
  });

  cacheCounter++;

  return {
    success: true,
    message: "순환 참조 데이터가 서버 캐시에 추가되었습니다",
    key: key,
    circularCount: circularData.length,
    memoryUsage: process.memoryUsage(),
  };
}

// 서버 캐시 상태 조회
export async function getServerCacheStatus(formData: FormData) {
  const totalSize = Array.from(serverCacheMetadata.values()).reduce(
    (sum, metadata) => sum + metadata.size,
    0
  );

  const totalAccessCount = Array.from(serverCacheMetadata.values()).reduce(
    (sum, metadata) => sum + metadata.accessCount,
    0
  );

  return {
    cacheSize: serverCache.size,
    metadataSize: serverCacheMetadata.size,
    totalDataSize: totalSize,
    totalAccessCount: totalAccessCount,
    counter: cacheCounter,
    memoryUsage: process.memoryUsage(),
  };
}

// 서버 캐시 일부 정리 (완전하지 않음)
export async function clearServerCache(formData: FormData) {
  const keysToDelete = Array.from(serverCache.keys()).slice(
    0,
    Math.floor(serverCache.size / 2)
  );

  keysToDelete.forEach((key) => {
    serverCache.delete(key);
    serverCacheMetadata.delete(key);
  });

  return {
    success: true,
    message: "서버 캐시가 일부 정리되었습니다 (완전하지 않음)",
    remainingCacheSize: serverCache.size,
    remainingMetadataSize: serverCacheMetadata.size,
    memoryUsage: process.memoryUsage(),
  };
}

// 서버 캐시 완전 정리
export async function clearAllServerCache(formData: FormData) {
  serverCache.clear();
  serverCacheMetadata.clear();
  cacheCounter = 0;

  return {
    success: true,
    message: "모든 서버 캐시가 정리되었습니다",
    memoryUsage: process.memoryUsage(),
  };
}

// 서버 캐시에서 랜덤 데이터 조회 (캐시 히트 시뮬레이션)
export async function simulateCacheAccess(formData: FormData) {
  const keys = Array.from(serverCache.keys());

  if (keys.length === 0) {
    return {
      success: false,
      message: "캐시가 비어있습니다",
      memoryUsage: process.memoryUsage(),
    };
  }

  // 랜덤하게 10개 키 선택
  const randomKeys = keys.sort(() => 0.5 - Math.random()).slice(0, 10);

  const accessedData = [];

  for (const key of randomKeys) {
    const data = serverCache.get(key);
    const metadata = serverCacheMetadata.get(key);

    if (data && metadata) {
      metadata.accessCount++;
      accessedData.push({
        key: key,
        size: metadata.size,
        accessCount: metadata.accessCount,
      });
    }
  }

  return {
    success: true,
    message: `${accessedData.length}개의 캐시 항목에 접근했습니다`,
    accessedData: accessedData,
    memoryUsage: process.memoryUsage(),
  };
}
