import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Wrench,
  CircuitBoard,
  Disc3,
  Cog,
  Snowflake,
  Camera,
  Warehouse,
  Coffee,
  BookOpen,
  Star,
  Plus,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./components/ui/accordion";
import { Heading, type Book } from "./Identity";
import { catalog, money } from "./data";
import { questions } from "./faq";

const icons = [Wrench, Disc3, Cog, CircuitBoard, Snowflake];
export function Catalog({ book }: { book: Book }) {
  return (
    <section id="services" className="wrap section">
      <div className="section-intro">
        <Heading label="Сервисное меню">Услуги и цены</Heading>
        <p>
          Стоимость указана за работу. Запчасти подберём по VIN и согласуем
          отдельно.
        </p>
      </div>
      <Tabs orientation="vertical" defaultValue="group-0" className="catalog">
        <TabsList aria-label="Направления ремонта">
          {catalog.map(({ name }, i) => {
            const Icon = icons[i];
            return (
              <TabsTrigger key={name} value={"group-" + i}>
                <Icon strokeWidth={1.5} />
                {name}
                <ArrowUpRight className="ml-auto" />
              </TabsTrigger>
            );
          })}
        </TabsList>
        {catalog.map(({ name, items }, i) => (
          <TabsContent value={"group-" + i} key={name}>
            {items.map((item) => (
              <article key={item.name} className="service-row">
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
                <div className="cost">
                  от {money(item.price)}
                  <span>
                    <Clock3 size={13} /> от {item.minutes} мин
                  </span>
                </div>
                <button
                  aria-label={"Выбрать услугу «" + item.name + "»"}
                  className="circle"
                  onClick={() => book(item.name)}
                >
                  <Plus />
                </button>
              </article>
            ))}
          </TabsContent>
        ))}
      </Tabs>
      <div className="diagnostic">
        <span>Не знаете, что выбрать?</span>
        <button
          className="text-link"
          onClick={() => book("Бесплатная диагностика")}
        >
          Бесплатная диагностика <ArrowUpRight size={17} />
        </button>
      </div>
    </section>
  );
}

function Metric({
  n,
  suffix,
  text,
}: {
  n: number;
  suffix: string;
  text: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let animation = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function paint(t: number) {
        const portion = Math.min(1, Math.max(0, (t - start) / 900));
        if (el)
          el.textContent = String(Math.round(n * (1 - (1 - portion) ** 3)));
        if (portion < 1) animation = requestAnimationFrame(paint);
      }
      animation = requestAnimationFrame(paint);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animation);
    };
  }, [n]);
  return (
    <div>
      <strong>
        <span ref={ref}>{n}</span>
        {suffix}
      </strong>
      <p>{text}</p>
    </div>
  );
}
const strengths = [
  {
    Icon: Camera,
    title: "Открытая ремзона",
    text: "Наблюдайте за осмотром в мастерской или по камере. Фото и видео отправим в мессенджер, старые детали вернём.",
  },
  {
    Icon: Warehouse,
    title: "Свой склад",
    text: "85% расходников есть на месте. Недостающие детали с центрального склада привезём за два часа.",
  },
  {
    Icon: Coffee,
    title: "Пока машина в работе",
    text: "Кофе, Wi-Fi и рабочие места с видом на ремзону. Если ремонт займёт от четырёх часов, предложим подменный автомобиль или такси до дома.",
  },
  {
    Icon: BookOpen,
    title: "Сервисная книжка",
    text: "Сохраняем пробег, список работ и артикулы запчастей. При продаже автомобиля вы сможете показать покупателю историю обслуживания.",
  },
];
export function Workshop({ showShop }: { showShop: () => void }) {
  return (
    <section className="section wrap" id="why">
      <Heading label="Стандарты APEX">Внутри сервиса</Heading>
      <div className="numbers">
        <Metric n={42} suffix="" text="параметра проверки" />
        <Metric n={5000} suffix="+" text="позиций на складе" />
        <Metric n={2} suffix=" года" text="гарантии или 40 000 км" />
      </div>
      <div className="workshop">
        <button className="shop-photo" onClick={showShop}>
          <img
            src="workshop.webp"
            width="1400"
            height="788"
            loading="lazy"
            alt="Визуализация ремзоны с двумя автомобилями"
          />
          <span>
            Визуализация ремзоны <ArrowUpRight size={18} />
          </span>
        </button>
        {strengths.map(({ Icon, title, text }) => (
          <article key={title}>
            <Icon strokeWidth={1.45} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
const work = [
  {
    name: "Volkswagen Tiguan 2.0 TSI",
    src: "timing.webp",
    part: "Цепь ГРМ",
    mileage: "115 000 км",
    symptom: "Стук при холодном пуске.",
    cause: "Растянулась цепь ГРМ.",
    repair: "Заменили привод и проверили фазы газораспределения.",
    outcome: "Двигатель запускается без постороннего шума.",
    duration: "1 день",
    labor: 18000,
    parts: 31000,
  },
  {
    name: "Kia Sportage 2.0",
    src: "brake.webp",
    part: "Тормозной диск",
    mileage: "92 000 км",
    symptom: "Педаль тормоза вибрирует.",
    cause: "Измерения показали биение передних дисков.",
    repair: "Очистили ступицы, заменили диски и колодки.",
    outcome: "Пульсация при торможении исчезла.",
    duration: "2 часа",
    labor: 4700,
    parts: 14800,
  },
  {
    name: "Toyota Camry 2.5",
    src: "steering.webp",
    part: "Рулевая тяга",
    mileage: "138 000 км",
    symptom: "Машину уводит вправо.",
    cause: "Износ рулевого наконечника.",
    repair: "Заменили наконечник и отрегулировали углы установки колёс.",
    outcome: "На контрольном проезде руль стоит прямо.",
    duration: "3 часа",
    labor: 5400,
    parts: 3600,
  },
];
export function Cases() {
  const [index, setIndex] = useState(0),
    item = work[index];
  return (
    <section id="cases" className="section wrap">
      <div className="section-intro">
        <Heading label="Примеры ремонта">Наши работы</Heading>
        <div className="arrows">
          <button
            className="circle"
            onClick={() => setIndex((index + work.length - 1) % work.length)}
            aria-label="Предыдущий пример"
          >
            <ArrowLeft />
          </button>
          <span>
            {index + 1} / {work.length}
          </span>
          <button
            className="circle"
            onClick={() => setIndex((index + 1) % work.length)}
            aria-label="Следующий пример"
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <div key={item.name} className="case" aria-live="polite">
        <figure>
          <img
            alt={item.part}
            src={item.src}
            loading="lazy"
            width={410}
            height={410}
          />
          <figcaption>Демонстрационный пример · Визуализация</figcaption>
        </figure>
        <article>
          <span className="caption">
            {item.part} · {item.mileage}
          </span>
          <h3>{item.name}</h3>
          <dl>
            {[
              ["До ремонта", item.symptom],
              ["Диагностика", item.cause],
              ["Решение", item.repair],
              ["Результат", item.outcome],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="case-total">
            <strong>{money(item.labor + item.parts)}</strong>
            <span>{item.duration}</span>
          </div>
          <p>
            Работа {money(item.labor)} · Детали {money(item.parts)}
          </p>
        </article>
      </div>
    </section>
  );
}
const specialists = [
  [
    "anna.webp",
    "Мастер-приёмщик",
    "Согласует смету, объясняет результаты осмотра и ведёт заказ до выдачи автомобиля.",
  ],
  [
    "dmitry.webp",
    "Моторист",
    "Проверяет фазы газораспределения и определяет причину неисправности двигателя.",
  ],
  [
    "ilya.webp",
    "Автоэлектрик",
    "Проверяет сигналы датчиков осциллографом и находит неисправности в проводке.",
  ],
];
export function Team() {
  return (
    <section id="team" className="section wrap">
      <div className="section-intro">
        <Heading label="Специалисты">Команда</Heading>
        <span className="caption">Демонстрационные портреты</span>
      </div>
      <div className="people">
        {specialists.map(([photo, role, text]) => (
          <article key={role}>
            <div>
              <img src={photo} alt="" width={410} height={410} loading="lazy" />
            </div>
            <h3>{role}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Feedback() {
  return (
    <>
      <section id="reviews" className="wrap section ratings">
        <Heading label="Оценки на картах">Отзывы</Heading>
        <div>
          <p>Демонстрационные оценки из брифа</p>
          {["Яндекс Карты", "2ГИС", "Google"].map((name, i) => (
            <div key={name}>
              <h3>{name}</h3>
              <span>
                <Star fill="currentColor" size={18} />
                {i === 2 ? "4,8" : "4,9"}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap section questions" id="faq">
        <Heading label="Перед визитом">Вопросы</Heading>
        <Accordion type="single" collapsible>
          {questions.map(([q, a]) => (
            <AccordionItem value={q} key={q}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionContent>{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
