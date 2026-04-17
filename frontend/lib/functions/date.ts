export const  formatSmartDate = (dateString: string): string => {
    const date = new Date(dateString.replace(" ", "T"));

    if (isNaN(date.getTime())) {
        return "Некорректная дата";
    }

    const now = new Date();

    const startOfToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
    ).getTime();
    const startOfDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
    ).getTime();
    const oneDayMs = 24 * 60 * 60 * 1000;

    const timeFormatter = new Intl.DateTimeFormat("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
    });
    const timeStr = timeFormatter.format(date);

    if (startOfDate === startOfToday) {
        return `Сегодня, ${timeStr}`;
    }

    if (startOfDate === startOfToday - oneDayMs) {
        return `Вчера, ${timeStr}`;
    }

    const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "short",
    });

    return `${dateFormatter.format(date)}, ${timeStr}`;
}
