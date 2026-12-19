import { useState } from "react";
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
} from "./components/ui/select";
import { Checkbox } from "./components/ui/checkbox";
import { Copy, RotateCcw, Check, Clock3 } from "lucide-react";
import { catalog, money } from "./data";
import { Action, Heading, type Book } from "./Identity";

const classes = ["Седан", "Кроссовер", "Внедорожник и коммерческий"];
const engines = ["Бензин", "Дизель", "Гибрид"];
const parts = ["Свои запчасти", "Запчасти сервиса (−10% на работу)"];
const [maintenance, chassis, , electric] = catalog;
const jobs = [
  ...maintenance.items.slice(0, 2),
  ...chassis.items.slice(0, 3),
  electric.items[0],
];
function Choice({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: string[];
  selected: number;
  onSelect: (n: number) => void;
}) {
  return (
    <div className="choice">
      <span>{label}</span>
      <Select value={String(selected)} onValueChange={(n) => onSelect(+n)}>
        <SelectTrigger aria-label={label}>
          <SelectValue>{options[selected]}</SelectValue>
        </SelectTrigger>
        <SelectContent position="popper" sideOffset={4}>
          {options.map((n, i) => (
            <SelectItem key={n} value={String(i)}>
              {n}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function Calculator({ book }: { book: Book }) {
  const [vehicle, setVehicle] = useState(0),
    [engine, setEngine] = useState(0),
    [stock, setStock] = useState(0),
    [selected, setSelected] = useState([0]);
  const [copied, setCopied] = useState(""),
    [fallback, setFallback] = useState("");
  const factor = [1, 1.15, 1.35][vehicle] * [1, 1.12, 1.2][engine];
  const chosen = jobs.filter((_, i) => selected.includes(i));
  const base = Math.round(chosen.reduce((sum, j) => sum + j.price, 0) * factor);
  const total = Math.round(base * (stock ? 0.9 : 1));
  const minutes = Math.ceil(
    chosen.reduce((sum, j) => sum + j.minutes, 0) * factor,
  );
  const estimate = [
    classes[vehicle],
    engines[engine],
    chosen.map((j) => j.name).join(", "),
    parts[stock],
    money(total),
    minutes + " мин",
  ].join(" · ");
  function reset() {
    setVehicle(0);
    setEngine(0);
    setStock(0);
    setSelected([]);
    setCopied("");
    setFallback("");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(estimate);
      setCopied(estimate);
      setFallback("");
    } catch {
      setFallback(estimate);
    }
  }
  return (
    <section id="calc" className="section wrap">
      <Heading label="Предварительная смета">Калькулятор ТО</Heading>
      <div className="calculator">
        <div className="options">
          <div className="fields">
            <Choice
              label="Класс автомобиля"
              options={classes}
              selected={vehicle}
              onSelect={setVehicle}
            />
            <Choice
              label="Двигатель"
              options={engines}
              selected={engine}
              onSelect={setEngine}
            />
          </div>
          <fieldset>
            <legend>Выберите работы</legend>
            {jobs.map((j, i) => (
              <label className="job" key={j.name}>
                <Checkbox
                  checked={selected.includes(i)}
                  onCheckedChange={(checked) =>
                    setSelected((prev) =>
                      checked ? [...prev, i] : prev.filter((x) => x !== i),
                    )
                  }
                />
                <span>{j.name}</span>
                <b>{money(Math.round(j.price * factor))}</b>
              </label>
            ))}
          </fieldset>
          <Choice
            label="Комплектующие"
            options={parts}
            selected={stock}
            onSelect={setStock}
          />
        </div>
        <Card className="receipt">
          <div className="flex items-center justify-between">
            <span className="caption">Ваша смета</span>
            <Button variant="ghost" onClick={reset}>
              <RotateCcw />
              Сбросить
            </Button>
          </div>
          <div aria-live="polite">
            <strong id="sum" key={total}>
              {money(total)}
            </strong>
            <div className="receipt-line">
              <span>Работ выбрано</span>
              <b>{chosen.length}</b>
            </div>
            <div className="receipt-line">
              <span>Скидка</span>
              <b>{money(base - total)}</b>
            </div>
            <div className="receipt-line">
              <span>Время ремонта</span>
              <b>
                <Clock3 size={15} />≈ {minutes} мин
              </b>
            </div>
          </div>
          <p>
            Запчасти рассчитаем отдельно по VIN. Окончательную цену согласуем до
            начала работ.
          </p>
          <Action
            id="fix"
            disabled={!selected.length}
            onClick={() => book("Расчет по калькулятору", estimate)}
          >
            Записаться по смете
          </Action>
          <Button
            variant="ghost"
            disabled={!selected.length}
            onClick={copy}
            className="copy"
          >
            {copied === estimate ? (
              <>
                <Check />
                Смета скопирована
              </>
            ) : (
              <>
                <Copy />
                Скопировать смету
              </>
            )}
          </Button>
          {fallback === estimate && (
            <label>
              Скопируйте текст вручную
              <textarea
                readOnly
                onFocus={(e) => e.target.select()}
                value={estimate}
              />
            </label>
          )}
        </Card>
      </div>
    </section>
  );
}
