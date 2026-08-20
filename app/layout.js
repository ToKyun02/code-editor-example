export const metadata = {
  title: "과제 테스트 사이트",
  description: "Monaco Editor + Sandpack 기반 과제 제출/채점 프로토타입",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, background: "#121212", color: "#eee" }}>
        {children}
      </body>
    </html>
  );
}
