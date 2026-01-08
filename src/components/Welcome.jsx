import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

//폰트 굵기 설정값
const FONT_WEIGHTS = {
  subtitle: { min: 400, max: 700, default: 100 },
  title: { min: 400, max: 900, default: 400 },
};

//문자열을 배열로 변환한뒤 각 글자로 쪼개고 폰트 굵기를 개별적으로 조절하기 위한 함수
const renderText = (text, className, baseWeight = 400) => {
  return [...text].map((char, i) => (
    <span
      key={i}
      className={className}
      style={{ fontVariationSettings: `'wght' ${baseWeight}` }}
    >
      {char === "" ? "\u00A0" : char}
    </span>
  ));
};

// 8. useGSAP 훅 내부에서 호출되는 함수입니다.
// 이 함수는 컨테이너 요소(p 또는 h1)와 폰트 타입('title' 또는 'subtitle')을 인자로 받습니다.
const setupTextHover = (container, type) => {
  // 8.1. 컨테이너 요소가 유효하지 않으면 함수를 즉시 종료합니다.
  if (!container) return;

  // 8.2. 컨테이너 내부의 모든 'span' 태그(각 글자)를 찾아 NodeList로 저장합니다.
  const letters = container.querySelectorAll("span");
  // 8.3. FONT_WEIGHTS 객체에서 해당 타입에 맞는 최소, 최대, 기본 폰트 굵기 값을 가져옵니다.
  const { min, max, default: base } = FONT_WEIGHTS[type];

  // 8.4. GSAP를 사용하여 글자의 폰트 굵기를 애니메이션하는 헬퍼 함수를 정의합니다.
  const animateLetters = (letter, weight, duration = 0.25) => {
    return gsap.to(letter, {
      duration,
      ease: "power2.out",
      fontVariationSettings: `'wght' ${weight}`,
    });
  };

  // 8.5. 마우스가 컨테이너 위에서 움직일 때 실행될 이벤트 핸들러를 정의합니다.
  const handleMouseMove = (e) => {
    const { left } = container.getBoundingClientRect(); //컨테이너의 왼쪽 위치
    const mouseX = e.clientX - left; //clientX는 뷰포트 기준

    // 각 글자에 대해 반복합니다.
    letters.forEach((letter) => {
      const { left: l, width: w } = letter.getBoundingClientRect();
      const distance = Math.abs(mouseX - (l - left + w / 2)); // 마우스와 글자 중심 사이의 거리
      const intensity = Math.exp(-(distance ** 2) / 2000); // 거리에 따른 강도 계산 (가까울수록 1에 가까워짐)

      // 계산된 강도에 따라 글자의 폰트 굵기를 애니메이션합니다.
      animateLetters(letter, min + (max - min) * intensity);
    });
  };

  // 8.6. 마우스가 컨테이너를 벗어났을 때 실행될 이벤트 핸들러를 정의합니다.
  const handleMouseLeave = () => {
    // 모든 글자의 폰트 굵기를 기본값으로 되돌리는 애니메이션을 실행합니다.
    letters.forEach((letter) => {
      animateLetters(letter, base, 0.3);
    });
  };

  // 8.7. 정의된 핸들러들을 실제 DOM 이벤트에 연결(등록)합니다.
  // 이제부터 사용자가 마우스를 움직이거나 컨테이너 밖으로 빼면 해당 핸들러 함수들이 실행됩니다.
  container.addEventListener("mousemove", handleMouseMove);
  container.addEventListener("mouseleave", handleMouseLeave);

  // 8.8. 클린업(정리) 함수를 반환합니다.
  // 이 함수는 지금 실행되지 않고, useGSAP으로 반환되어 컴포넌트가 언마운트될 때 호출됩니다.
  // 등록했던 이벤트 리스너들을 제거하여 메모리 누수를 방지하는 역할을 합니다.
  return () => {
    container.removeEventListener("mousemove", handleMouseMove);
    container.removeEventListener("mouseleave", handleMouseLeave);
  };
};

// 1. Welcome 컴포넌트가 렌더링을 시작합니다.
export default function Welcome() {
  // 2. DOM 요소를 참조하기 위한 useRef 훅이 호출됩니다. 초기값은 null입니다.
  // 이 ref들은 나중에 h1과 p 태그에 연결됩니다.
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);

  // 6. 컴포넌트가 마운트된 후(즉, JSX가 렌더링된 후) useGSAP 훅이 한 번 실행됩니다. (useEffect와 유사)
  useGSAP(() => {
    // 7. useGSAP 콜백 함수 내부입니다. 이 시점에는 titleRef.current와 subtitleRef.current가 DOM 요소를 가리키고 있습니다.
    // setupTextHover 함수를 호출하여 각 요소에 마우스 호버 애니메이션 이벤트를 설정합니다.
    const titleCleanup = setupTextHover(titleRef.current, "title");
    const subtitleCleanup = setupTextHover(subtitleRef.current, "subtitle");

    // 9. 컴포넌트가 언마운트될 때 실행될 클린업 함수를 반환합니다.
    // 이 함수는 setupTextHover에서 반환된 클린업 함수들을 호출하여 추가했던 이벤트 리스너를 제거합니다.
    return () => {
      subtitleCleanup();
      titleCleanup();
    };
  }, []); // 의존성 배열이 비어 있으므로, 마운트 시 한 번만 실행됩니다.

  // 3. 컴포넌트의 JSX 구조가 반환됩니다.
  return (
    <section id="welcome">
      {/* 4. renderText 함수가 호출되어 "Hey, I'm Jun!..." 문자열을 각 글자가 담긴 span 태그의 배열로 변환합니다. */}
      {/* 렌더링이 완료되면 이 p 태그는 subtitleRef.current에 할당됩니다. */}
      <p ref={subtitleRef}>
        {renderText(
          "Hey, I'm Jun! Welcome to my",
          "text-3xl font-georama",
          400,
        )}
      </p>
      {/* 5. renderText 함수가 다시 호출되어 "Portfolio" 문자열을 span 태그 배열로 변환합니다. */}
      {/* 렌더링이 완료되면 이 h1 태그는 titleRef.current에 할당됩니다. */}
      <h1 ref={titleRef} className="mt-7">
        {renderText("Portfolio", "text-9xl italic font-georama", 700)}
      </h1>
      <div className="small-screen">
        <p>This Portfolio is designed for desktop/tabled screens only.</p>
      </div>
    </section>
  );
}
