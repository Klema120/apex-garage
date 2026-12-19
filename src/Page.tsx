import { useEffect, useState, useRef } from "react";
import { ArrowUp, ArrowUpRight, Clock3 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./components/ui/dialog";
import { Booking } from "./Booking";
import { Calculator } from "./Calculator";
import { Header, Hero, Action, Heading, Logo, navigation } from "./Identity";
import { Catalog, Workshop, Cases, Team, Feedback } from "./Sections";
import { business, catalog } from "./data";

const services = [
  "Консультация мастера",
  "Бесплатная диагностика",
  ...catalog.flatMap((g) => g.items.map((j) => j.name)),
];
type Panel = "menu" | "booking" | "privacy" | "shop" | "warranty";

function Hours() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("ru", {
      timeZone: business.zone,
      hour: "2-digit",
      hourCycle: "h23",
    });
    function refresh() {
      const h = Number(clock.format(new Date()));
      setStatus(h >= 8 && h < 21 ? "Сейчас открыты" : "Сейчас закрыты");
    }
    refresh();
    const id = setInterval(refresh, 60000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="hours">
      <Clock3 />
      Ежедневно с 08:00 до 21:00{" "}
      <span>
        {status}
        {business.freeLifts !== null
          ? " · свободных подъёмников " + business.freeLifts
          : ""}
      </span>
    </div>
  );
}
export function Page() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [request, setRequest] = useState({ title: services[0], estimate: "" });
  const trigger = useRef<HTMLElement | null>(null);
  function show(next: Panel) {
    trigger.current = document.activeElement as HTMLElement;
    setPanel(next);
  }
  function book(title: string, estimate = "") {
    setRequest({ title, estimate });
    show("booking");
  }
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("visible-section");
            io.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -3% 0px" },
    );
    document
      .querySelectorAll("main>.section")
      .forEach((section) => io.observe(section));
    return () => io.disconnect();
  }, []);
  const links = [
    ["Позвонить", business.phone && "tel:" + business.phone],
    ["WhatsApp", business.whatsapp],
    ["Telegram", business.telegram],
    ["Как добраться", business.route],
  ].filter(([, url]) => url);
  return (
    <>
      <a className="skip" href="#main">
        К содержанию
      </a>
      <Header book={book} menu={() => show("menu")} />
      <main id="main">
        <Hero
          showShop={() => show("shop")}
          showWarranty={() => show("warranty")}
        />
        <Catalog book={book} />
        <Calculator book={book} />
        <Workshop showShop={() => show("shop")} />
        <Cases />
        <Team />
        <Feedback />
        <section id="contacts" className="section wrap contact">
          <div>
            <Heading label="Контакты">На сервис</Heading>
            <Hours />
            <p>
              {business.address || "Адрес и телефон сервиса пока не указаны."}
            </p>
            <div className="flex flex-wrap gap-4">
              {links.map(([name, url]) => (
                <a href={url} key={name} className="text-link">
                  {name}
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </div>
          </div>
          <Action onClick={() => book(services[0])}>
            Записаться на сервис
          </Action>
        </section>
      </main>
      <footer className="wrap">
        <div className="foot-top">
          <Logo />
          <nav aria-label="Навигация в подвале">
            {navigation.map(([id, text]) => (
              <a href={"#" + id} key={id}>
                {text}
              </a>
            ))}
          </nav>
          <a href="#top" className="circle" aria-label="Наверх">
            <ArrowUp />
          </a>
        </div>
        <div className="wordmark" aria-hidden="true">
          APEX GARAGE
        </div>
        <div className="foot-end">
          <span>{business.legal || "APEX GARAGE"}</span>
          <button onClick={() => show("privacy")}>
            Политика конфиденциальности
          </button>
        </div>
      </footer>
      <Dialog
        open={panel !== null}
        onOpenChange={(open) => {
          if (!open) setPanel(null);
        }}
      >
        <DialogContent
          className={"panel " + panel}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            trigger.current?.focus({ preventScroll: true });
          }}
        >
          {panel === "booking" && (
            <Booking
              key={request.title}
              initial={request.title}
              estimate={request.estimate}
              services={
                request.estimate
                  ? ["Расчет по калькулятору", ...services]
                  : services
              }
            />
          )}
          {panel === "menu" && (
            <>
              <DialogTitle>Меню</DialogTitle>
              <DialogDescription className="sr-only">
                Разделы сайта
              </DialogDescription>
              <nav>
                {navigation.map(([id, text]) => (
                  <a key={id} href={"#" + id} onClick={() => setPanel(null)}>
                    {text}
                    <ArrowUpRight />
                  </a>
                ))}
              </nav>
              <Hours />
            </>
          )}
          {panel === "shop" && (
            <>
              <DialogTitle>Открытая ремзона</DialogTitle>
              <DialogDescription>
                Визуализация мастерской. Осмотр можно смотреть вживую или по
                камере.
              </DialogDescription>
              <img
                alt="Двухстоечный подъёмник в мастерской"
                src="workshop.webp"
                width="1400"
                height="788"
              />
            </>
          )}
          {panel === "warranty" && (
            <>
              <DialogTitle>Гарантия на ремонт</DialogTitle>
              <DialogDescription>
                2 года или 40 000 км на работы и установленные запчасти. В
                заказ-наряде указываем, что заменили и какие детали поставили.
              </DialogDescription>
              <button className="text-link" onClick={() => book(services[0])}>
                Обсудить с мастером <ArrowUpRight />
              </button>
            </>
          )}
          {panel === "privacy" && (
            <>
              <DialogTitle>Данные для записи</DialogTitle>
              <DialogDescription>
                Имя, телефон, марку автомобиля и список работ используем для
                согласования визита. При выборе «Скачать заявку» данные остаются
                на вашем устройстве. В версии с сервером кнопка «Отправить заявку»
                сохраняет данные на сервере приёмки.
              </DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
