// 출제자가 과제를 정의하는 곳입니다.
// - dependencies: 출제자가 허용한 패키지만 여기 적습니다. 유저는 이 목록을 수정할 수 없습니다.
// - files: 각 파일마다 editable 플래그로 유저가 수정 가능한지 여부를 정합니다.
// - entry: 미리보기(iframe)가 렌더링을 시작할 진입 파일입니다.
// - testFile: 자동 채점에 사용할 테스트 코드 파일입니다 (유저에게는 보이지 않음).

export const assignments = {
  "assignment-01": {
    id: "assignment-01",
    title: "과제 1: Counter 컴포넌트 만들기",
    description:
      "버튼을 클릭하면 숫자가 1씩 증가하는 Counter 컴포넌트를 완성하세요. App.js의 TODO 부분만 수정하면 됩니다.",
    dependencies: {
      react: "18.2.0",
      "react-dom": "18.2.0",
    },
    entry: "/App.js",
    testFile: "/test.js",
    files: {
      "/App.js": {
        code: `import React, { useState } from "react";

export default function App() {
  // TODO: count 상태와 increment 함수를 구현하세요.
  const [count, setCount] = useState(0);

  return (
    <div style={{ fontFamily: "sans-serif", padding: 24 }}>
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>+1</button>
    </div>
  );
}
`,
        editable: true,
      },
      "/index.js": {
        code: `import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

const root = createRoot(document.getElementById("root"));
root.render(<App />);
`,
        editable: false,
      },
      "/test.js": {
        code: `// 자동 채점용 테스트 (유저에게 노출되지 않음)
// 실제 서비스에서는 이 파일을 iframe 밖 서버에서 별도로 실행하는 것을 권장합니다.
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

function runTests() {
  const results = [];
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  root.render(<App />);

  setTimeout(() => {
    const button = container.querySelector("button");
    const before = container.querySelector("h1").textContent;
    button.click();
    setTimeout(() => {
      const after = container.querySelector("h1").textContent;
      results.push({
        name: "버튼 클릭 시 count가 증가해야 함",
        pass: before !== after,
      });
      window.parent.postMessage({ type: "TEST_RESULTS", results }, "*");
    }, 50);
  }, 50);
}

runTests();
`,
        editable: false,
      },
    },
  },
};

export function getAssignment(id) {
  return assignments[id] ?? null;
}
