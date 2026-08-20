"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import {
  SandpackProvider,
  SandpackPreview,
  SandpackConsole,
  useSandpack,
  useActiveCode,
} from "@codesandbox/sandpack-react";

// ------------------------------------------------------------------
// Monaco 에디터와 Sandpack의 "활성 파일 코드"를 서로 동기화하는 부분.
// Sandpack 자체 에디터는 화면에 렌더링하지 않고, 번들러/미리보기 엔진으로만 사용합니다.
// ------------------------------------------------------------------
function MonacoBoundToSandpack({ editable }) {
  const { code, updateCode } = useActiveCode();
  const { sandpack } = useSandpack();

  const handleChange = useCallback(
    (value) => {
      if (!editable) return;
      updateCode(value ?? "");
    },
    [editable, updateCode]
  );

  return (
    <Editor
      key={sandpack.activeFile}
      height="100%"
      defaultLanguage="javascript"
      path={sandpack.activeFile}
      value={code}
      onChange={handleChange}
      options={{
        readOnly: !editable,
        minimap: { enabled: false },
        fontSize: 14,
        automaticLayout: true,
        scrollBeyondLastLine: false,
      }}
      theme="vs-dark"
    />
  );
}

// ------------------------------------------------------------------
// 파일 탭 (출제자가 editable: true 로 설정한 파일만 유저에게 노출)
// ------------------------------------------------------------------
function FileTabs({ files }) {
  const { sandpack } = useSandpack();
  const visibleFiles = Object.entries(files).filter(([, f]) => f.editable);

  return (
    <div style={{ display: "flex", gap: 4, borderBottom: "1px solid #333" }}>
      {visibleFiles.map(([path]) => (
        <button
          key={path}
          onClick={() => sandpack.setActiveFile(path)}
          style={{
            padding: "8px 14px",
            background: sandpack.activeFile === path ? "#1e1e1e" : "#2d2d2d",
            color: "#ddd",
            border: "none",
            borderBottom:
              sandpack.activeFile === path
                ? "2px solid #4ea1ff"
                : "2px solid transparent",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          {path}
        </button>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------
// 채점 버튼: 유저의 현재 코드 + 출제자의 testFile 을 합쳐서
// 숨겨진 Sandpack 인스턴스에서 실행하고, postMessage로 결과를 받습니다.
// (실전에서는 이 채점을 서버/CI에서 신뢰성 있게 다시 돌리는 걸 권장합니다.
//  브라우저 채점은 참고용 즉시 피드백으로만 사용하세요.)
// ------------------------------------------------------------------
function GradingRunner({ assignment, userFiles, triggerKey }) {
  const [results, setResults] = useState(null);

  useEffect(() => {
    function onMessage(e) {
      if (e.data?.type === "TEST_RESULTS") {
        setResults(e.data.results);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (!triggerKey) return null;

  const gradingFiles = {};
  for (const [path, f] of Object.entries(assignment.files)) {
    gradingFiles[path] = { code: userFiles[path] ?? f.code };
  }

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ height: 0, overflow: "hidden" }}>
        <SandpackProvider
          key={triggerKey}
          template="react"
          customSetup={{
            dependencies: assignment.dependencies,
            entry: assignment.testFile,
          }}
          files={gradingFiles}
        >
          <SandpackPreview showOpenInCodeSandbox={true} showRefreshButton={false} />
        </SandpackProvider>
      </div>

      <div
        style={{
          background: "#1e1e1e",
          color: "#ddd",
          padding: 12,
          borderRadius: 6,
          fontSize: 13,
        }}
      >
        {results === null && "채점 중..."}
        {results !== null &&
          results.map((r, i) => (
            <div
              key={i}
              style={{ color: r.pass ? "#4caf50" : "#f44336", marginBottom: 4 }}
            >
              {r.pass ? "✅" : "❌"} {r.name}
            </div>
          ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// 메인 컴포넌트
// ------------------------------------------------------------------
export default function AssignmentEditor({ assignment }) {
  // 유저가 수정한 코드를 파일별로 보관 (제출/채점 시 사용)
  const userFilesRef = useRef({});
  const [triggerKey, setTriggerKey] = useState(null);

  const sandpackFiles = {};
  for (const [path, f] of Object.entries(assignment.files)) {
    sandpackFiles[path] = { code: f.code, hidden: !f.editable };
  }

  return (
    <SandpackProvider
  template="react"
  customSetup={{
    // 출제자가 정한 패키지만 설치됩니다. 유저는 이 값을 바꿀 UI 자체가 없습니다.
    dependencies: assignment.dependencies,
  }}
  files={sandpackFiles}
  options={{ visibleFiles: [assignment.entry], activeFile: assignment.entry }}
>
      <FileSync assignment={assignment} userFilesRef={userFilesRef} />

      <div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gridAutoRows: "1fr",        // 추가
    gap: 16,
    height: "70vh",
  }}
>
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      border: "1px solid #333",
      borderRadius: 8,
      overflow: "hidden",
      height: "100%",           // 추가
      minHeight: 0,             // 추가
    }}
  >
    <FileTabs files={assignment.files} />
    <div style={{ flex: 1, minHeight: 0 }}>   {/* minHeight: 0 추가 */}
      <MonacoBoundToSandpack editable={true} />
    </div>
  </div>

  <div
    style={{
      display: "flex",
      flexDirection: "column",
      border: "1px solid #333",
      borderRadius: 8,
      overflow: "hidden",
      height: "100%",           // 추가
      minHeight: 0,             // 추가
    }}
  >
    <div style={{ flex: "6 1 0%", minHeight: 0 }}>   {/* 감싸는 div로 변경 */}
      <SandpackPreview
        showOpenInCodeSandbox={false}
        style={{ height: "100%" }}
      />
    </div>
    <div style={{ flex: "4 1 0%", minHeight: 0 }}>   {/* 감싸는 div로 변경 */}
      <SandpackConsole style={{ height: "100%" }} />  {/* 40% → 100% */}
    </div>
  </div>
</div>
      <div style={{ marginTop: 16 }}>
        <button
          onClick={() => setTriggerKey(Date.now())}
          style={{
            padding: "10px 20px",
            background: "#4ea1ff",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          채점하기
        </button>
        <GradingRunner
          assignment={assignment}
          userFiles={userFilesRef.current}
          triggerKey={triggerKey}
        />
      </div>
    </SandpackProvider>
  );
}

// Sandpack 내부 파일 상태 변경을 ref에 계속 반영 (채점 시 최신 코드 사용)
function FileSync({ assignment, userFilesRef }) {
  const { sandpack } = useSandpack();

  useEffect(() => {
    for (const path of Object.keys(assignment.files)) {
      const f = sandpack.files[path];
      if (f) userFilesRef.current[path] = f.code;
    }
  }, [sandpack.files, assignment.files, userFilesRef]);

  return null;
}
