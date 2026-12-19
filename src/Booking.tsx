import { useState, type FormEvent } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { NativeSelect } from "./components/ui/native-select";
import { DialogTitle, DialogDescription } from "./components/ui/dialog";
export function Booking({
  initial,
  estimate,
  services,
}: {
  initial: string;
  estimate: string;
  services: string[];
}) {
  const [service, setService] = useState(initial),
    [phone, setPhone] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  const offline =
    location.protocol === "file:" || import.meta.env?.VITE_STATIC_SITE === "true";
  function formatPhone(input: string) {
    const digits = input
      .replace(/\D/g, "")
      .replace(/^(7|8)(?=\d{10}$)/, "")
      .slice(0, 10);
    return digits
      ? "+7 (" +
          digits.slice(0, 3) +
          (digits.length > 3 ? ") " + digits.slice(3, 6) : "") +
          (digits.length > 6 ? "-" + digits.slice(6, 8) : "") +
          (digits.length > 8 ? "-" + digits.slice(8) : "")
      : "";
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      estimate: service === "Расчет по калькулятору" ? estimate : "",
    };
    setBusy(true);
    setError("");
    try {
      if (offline) {
        const url = URL.createObjectURL(
          new Blob([Object.values(data).join("\n")], {
            type: "text/plain;charset=utf-8",
          }),
        );
        let link = document.createElement("a");
        link.href = url;
        link.download = "APEX-заявка.txt";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      } else {
        const response = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!response.ok || !(await response.json()).id) throw Error();
      }
      setDone(true);
    } catch {
      setError("Не удалось сохранить заявку. Попробуйте снова.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <DialogTitle>
        {done
          ? offline
            ? "Заявка подготовлена"
            : "Заявка принята"
          : "Запись на сервис"}
      </DialogTitle>
      <DialogDescription>
        {done
          ? offline
            ? "Сохраните файл для передачи мастеру."
            : "Мастер уточнит время приема."
          : offline
            ? "Заполните и скачайте заявку. Передать её мастеру нужно самостоятельно."
            : "Оставьте контакты для согласования визита."}
      </DialogDescription>
      {!done && (
        <form onSubmit={submit}>
          <label>
            Имя
            <Input
              name="name"
              required
              minLength={2}
              maxLength={80}
              autoComplete="given-name"
            />
          </label>
          <label>
            Телефон
            <Input
              name="phone"
              type="tel"
              required
              pattern=".{18}"
              minLength={18}
              autoComplete="tel"
              value={phone}
              placeholder="+7 (___) ___-__-__"
              onChange={(e) =>
                setPhone(formatPhone(e.target.value.replace(/^\+7\s*/, "")))
              }
            />
          </label>
          <label>
            Марка и модель
            <Input name="car" required maxLength={100} />
          </label>
          <label>
            Услуга
            <NativeSelect
              name="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
            >
              {services.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </NativeSelect>
          </label>
          {service === "Расчет по калькулятору" && <p>{estimate}</p>}
          <label>
            <input type="checkbox" required /> Согласен на обработку данных для
            записи
          </label>
          <Button disabled={busy}>
            {offline ? "Скачать заявку" : "Отправить заявку"}
          </Button>
          <p role="status">{error}</p>
        </form>
      )}
    </>
  );
}
