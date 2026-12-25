
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import "./ServiceNotice.css";

const NOTICE_KEY = "gradu:shutdown:20270219";
const DISMISS_KEY = `${NOTICE_KEY}:dismissed`;
const SEEN_KEY = `${NOTICE_KEY}:seen`;

const CONTACT_EMAIL = "gradu.ate0420@gmail.com";

type ServiceNoticeProps = {
  showBanner?: boolean;
};

function shouldShowNotice(): boolean {
  try {
    return (
      localStorage.getItem(DISMISS_KEY) !== "true" &&
      sessionStorage.getItem(SEEN_KEY) !== "true"
    );
  } catch {
    return true;
  }
}

function MegaphoneIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3 11 18-5v12L3 14v-3z" />
      <path d="M7 15v4a2 2 0 0 0 4 0v-3" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export default function ServiceNotice({
  showBanner = false,
}: ServiceNoticeProps) {
  const [open, setOpen] = useState(shouldShowNotice);
  const dialogRef = useRef<HTMLElement>(null);

  // 현재 세션에서 자동 표시 중단
  const handleClose = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, "true");
    } catch {
      // Storage 사용이 제한된 경우에도 닫기 허용
    }

    setOpen(false);
  }, []);

  // 이후 접속에서도 자동 표시 중단
  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "true");
    } catch {
      // Storage 사용이 제한된 경우에도 닫기 허용
    }

    handleClose();
  };

  // 모달 표시 시 스크롤 제한 및 키보드 처리
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;

    document.body.style.overflow = "hidden";

    dialog?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
        return;
      }

      if (event.key !== "Tab" || !dialog) return;

      const focusableElements =
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex="0"]'
        );

      const first = focusableElements[0];
      const last =
        focusableElements[focusableElements.length - 1];

      if (!first || !last) return;

      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (
          activeElement === first ||
          activeElement === dialog ||
          !dialog.contains(activeElement)
        ) {
          event.preventDefault();
          last.focus();
        }
      } else {
        if (
          activeElement === last ||
          activeElement === dialog ||
          !dialog.contains(activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, [open, handleClose]);

  return (
    <>
      {/* 메인 화면 상시 공지 배너 */}
      {showBanner && (
        <aside
          className="service-notice-banner"
          aria-label="서비스 종료 공지"
        >
          <div className="service-notice-banner-icon">
            <MegaphoneIcon />
          </div>

          <div className="service-notice-banner-text">
            <strong>GRADU 서비스 종료 안내</strong>

            <p>
              2027년 2월 19일(금) 서비스가 종료됩니다.
            </p>
          </div>

          <button
            type="button"
            className="service-notice-detail"
            onClick={() => setOpen(true)}
          >
            자세히 보기
            <ChevronIcon />
          </button>
        </aside>
      )}

      {/* 서비스 종료 안내 모달 */}
      {open &&
        createPortal(
          <div className="service-notice-overlay">
            <section
              ref={dialogRef}
              className="service-notice-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-notice-title"
              tabIndex={-1}
            >
              {/* 헤더 */}
              <div className="service-notice-header">
                <div className="service-notice-modal-icon">
                  <MegaphoneIcon />
                </div>

                <button
                  type="button"
                  className="service-notice-close"
                  aria-label="공지 닫기"
                  onClick={handleClose}
                >
                  <CloseIcon />
                </button>
              </div>

              {/* 제목 */}
              <div className="service-notice-heading">
                <h2 id="service-notice-title">
                  GRADU 서비스 종료 안내
                </h2>

                <p>
                  그동안 GRADU를 이용해 주셔서 감사합니다.
                </p>
              </div>

              {/* 종료일 */}
              <div className="service-notice-date">
                <span>서비스 종료일</span>
                <strong>2027년 2월 19일 (금)</strong>
              </div>

              {/* 공지 본문 */}
              <div className="service-notice-body">
                <p>
                  GRADU는 2027년 2월 19일을 마지막으로
                  서비스 운영을 종료하게 되었습니다.
                </p>

                <p>
                  종료일까지 기존 서비스를 정상적으로
                  이용하실 수 있습니다. 필요한 이수 현황
                  및 졸업 설계 정보는 미리 저장해 주시기
                  바랍니다.
                </p>

                <p>
                  서비스 종료 후 보유 중인 개인정보는
                  관련 법령에 따라 파기할 예정입니다.
                </p>

                <p>
                  여러분의 대학 생활에 함께할 수 있어
                  감사했습니다.
                </p>

                {/* 문의 이메일 */}
                <div className="service-notice-contact">
                  <div className="service-notice-contact-title">
                    <MailIcon />
                    <strong>서비스 종료 관련 문의</strong>
                  </div>

                  <p>
                    궁금한 사항이 있으시면 아래 이메일로
                    문의해 주세요.
                  </p>

                  <a
                    className="service-notice-email"
                    href={`mailto:${CONTACT_EMAIL}`}
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>

                <p className="service-notice-signature">
                  GRADU 팀 드림
                </p>
              </div>

              {/* 하단 버튼 */}
              <div className="service-notice-footer">
                <button
                  type="button"
                  className="service-notice-dismiss"
                  onClick={handleDismiss}
                >
                  다시 보지 않기
                </button>

                <button
                  type="button"
                  className="service-notice-confirm"
                  onClick={handleClose}
                >
                  확인
                </button>
              </div>
            </section>
          </div>,
          document.body
        )}
    </>
  );
}
