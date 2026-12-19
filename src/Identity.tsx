import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUpRight, BadgeCheck, Menu } from "lucide-react";
import { Button } from "./components/ui/button";

export const navigation = [
  ["services", "Услуги и цены"],
  ["calc", "Калькулятор ТО"],
  ["why", "О сервисе"],
  ["cases", "Наши работы"],
  ["reviews", "Отзывы"],
  ["contacts", "Контакты"],
] as const;
export type Book = (title: string, estimate?: string) => void;

export function Logo() {
  return (
    <a className="logo" href="#top">
      <svg viewBox="0 0 54 34" fill="currentColor" aria-hidden="true">
        <path d="M1 31 21 3h10L11 31zm15 0L35 3h4l14 28H42l-7-15-5 7h6l3 8z" />
      </svg>
      <span>
        APEX <span>GARAGE</span>
      </span>
    </a>
  );
}

export function Header({ book, menu }: { book: Book; menu: () => void }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    document
      .querySelectorAll("main>section")
      .forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);
  return (
    <header className="mast">
      <div className="wrap">
        <Logo />
        <nav aria-label="Основная навигация">
          {navigation.map(([id, text]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
            >
              {text}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button
            className="reserve"
            onClick={() => book("Консультация мастера")}
          >
            Записаться <ArrowUpRight />
          </Button>
          <Button id="burger" aria-label="Открыть меню" onClick={menu}>
            <Menu />
          </Button>
        </div>
      </div>
    </header>
  );
}

export function Action({
  children,
  href,
  onClick,
  disabled,
  id,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  id?: string;
}) {
  const inner = (
    <>
      <span>{children}</span>
      <span className="action-icon">
        <ArrowUpRight strokeWidth={1.6} />
      </span>
    </>
  );
  return href ? (
    <a className="action" href={href}>
      {inner}
    </a>
  ) : (
    <Button className="action" id={id} disabled={disabled} onClick={onClick}>
      {inner}
    </Button>
  );
}

export function Heading({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="heading">
      <span className="label">{label}</span>
      <h2>{children}</h2>
    </div>
  );
}

export function Hero({
  showShop,
  showWarranty,
}: {
  showShop: () => void;
  showWarranty: () => void;
}) {
  const car = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = car.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    function scroll() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        el?.style.setProperty("--drift", Math.min(scrollY * 0.044, 32) + "px");
        frame = 0;
      });
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section className="hero" aria-label="APEX GARAGE">
      <div className="hero-inner wrap">
        <div className="studio">
          <img
            className="stage"
            src="stage.webp"
            srcSet="studio-small.webp 840w, stage.webp 1560w"
            sizes="(max-width: 700px) 90vw, 100vw"
            fetchPriority="high"
            alt=""
            width="1560"
            height="709"
          />
          <h1>
            <span className="hero-kicker">Независимый автосервис</span>
            <span className="wordmark">APEX GARAGE</span>
          </h1>
          <div ref={car} className="car">
            <img
              width="1500"
              height="750"
              fetchPriority="high"
              src="coupe.webp"
              srcSet="coupe-small.webp 800w, coupe.webp 1500w"
              sizes="(max-width: 700px) 96vw, 56vw"
              alt="Оранжевый спортивный автомобиль в студии"
            />
          </div>
        </div>
        <div className="hero-bottom">
          <button className="snap" onClick={showShop}>
            <img src="shop-thumb.webp" width="340" height="191" alt="" />
            <span>
              Внутри сервиса <ArrowUpRight size={16} />
            </span>
          </button>
          <div className="hero-text">
            <p>
              Ремонт и ТО иномарок
              <br />с фиксацией цены до начала работ
            </p>
            <Action href="#calc">Рассчитать стоимость</Action>
          </div>
          <button className="ticket" onClick={showWarranty}>
            <span>
              <BadgeCheck size={24} strokeWidth={1.55} />
              <ArrowUpRight size={17} />
            </span>
            <strong>2 года</strong>
            <span>Гарантия на ремонт</span>
          </button>
        </div>
        <div className="hero-base">
          <a href="#services">
            <ArrowDown size={15} /> К услугам
          </a>
          <span>
            Ежедневно <b>08:00 — 21:00</b>
          </span>
        </div>
      </div>
    </section>
  );
}
