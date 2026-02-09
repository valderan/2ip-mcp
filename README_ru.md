# 2ip MCP Server

[English version / Английская версия](README.md)

Лёгкий сервер Model Context Protocol (MCP), который получает ваш публичный IP-адрес и информацию о сети из нескольких надёжных источников с автоматическим переключением при недоступности.

## Зачем нужен этот MCP?

При работе с AI-ассистентами вроде Claude часто возникает необходимость быстро узнать свой публичный IP-адрес, местоположение, провайдера или другие сетевые данные. Этот MCP-сервер предоставляет эту информацию прямо в диалоге, без необходимости открывать браузер или запускать отдельные команды.

### Варианты использования

- **Отладка сети**: Быстро проверить текущий публичный IP и провайдера
- **Проверка VPN/Proxy**: Убедиться, что трафик идёт через ожидаемое местоположение
- **Удалённая работа**: Подтвердить настройки сети при устранении проблем с подключением
- **Разработка**: Получить информацию о сети, не покидая AI-ассистента

## Какую информацию предоставляет

- **IP-адрес**: Ваш публичный IPv4/IPv6 адрес
- **Местоположение**: Город и страна на основе геолокации IP
- **Регион/Страна**: Подробная географическая информация
- **Провайдер (ISP)**: Ваш интернет-провайдер
- **Часовой пояс**: Текущий часовой пояс
- **Координаты**: Широта и долгота (если доступно)

## Источники данных

Использует несколько источников с автоматическим переключением для максимальной надёжности:

1. **ifconfig.co** - Основной источник (полная информация)
2. **ipinfo.io** - Резервный источник (полная информация)
3. **checkip.amazonaws.com** - Последний резерв (только IP)

## Переменные окружения

### `DATA`

Управляет возвращаемыми данными:

- `ALL` (по умолчанию) - Возвращает полную информацию об IP (IP, местоположение, провайдер, часовой пояс и т.д.)
- `IP` - Возвращает только IP-адрес (быстрее, использует checkip.amazonaws.com)

### `SOURCE`

Устанавливает предпочтительный источник данных (по умолчанию: `ifconfig.co`). При недоступности автоматически переключается на другие источники.

Доступные источники:

1. `ifconfig.co` - Полная информация (по умолчанию)
2. `ipinfo.io` - Полная информация (резерв)
3. `checkip.amazonaws.com` - Только IP (последний резерв)

## Установка

### Через npx (Рекомендуется)

Установка не требуется - запустите напрямую через npx:

```bash
npx github:valderan/2ip-mcp
```

### Установка из GitHub

```bash
npm install github:valderan/2ip-mcp
```

Или добавьте в ваш `package.json`:

```json
{
  "dependencies": {
    "2ip-mcp": "github:valderan/2ip-mcp"
  }
}
```

### Глобальная установка

```bash
npm install -g github:valderan/2ip-mcp
2ip-mcp
```

### Из исходного кода

```bash
git clone https://github.com/valderan/2ip-mcp.git
cd 2ip-mcp
npm install
npm run build
npm start
```

## Настройка

### Claude Desktop

Добавьте в конфигурационный файл Claude Desktop:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

**Linux**: `~/.config/Claude/claude_desktop_config.json`

#### Вариант 1: Использование npx (из GitHub)

Базовая конфигурация:

```json
{
  "mcpServers": {
    "2ip": {
      "command": "npx",
      "args": ["-y", "github:valderan/2ip-mcp"]
    }
  }
}
```

С переменными окружения:

```json
{
  "mcpServers": {
    "2ip": {
      "command": "npx",
      "args": ["-y", "github:valderan/2ip-mcp"],
      "env": {
        "DATA": "ALL",
        "SOURCE": "ifconfig.co"
      }
    }
  }
}
```

#### Вариант 2: Использование установленного пакета локально

```json
{
  "mcpServers": {
    "2ip": {
      "command": "node",
      "args": ["/путь/к/node_modules/2ip-mcp/dist/server.js"]
    }
  }
}
```

#### Вариант 3: Клонировать и запустить локально

Сначала клонируйте и соберите:

```bash
git clone https://github.com/valderan/2ip-mcp.git
cd 2ip-mcp
npm install
npm run build
```

Затем добавьте в конфиг:

```json
{
  "mcpServers": {
    "2ip": {
      "command": "node",
      "args": ["/путь/к/2ip-mcp/dist/server.js"]
    }
  }
}
```

После обновления конфигурации перезапустите Claude Desktop.

### Другие MCP-клиенты

Этот сервер следует стандартному протоколу MCP и должен работать с любым совместимым с MCP клиентом. Используйте команду `npx 2ip-mcp` или `node dist/server.js` как исполняемый файл сервера.

## Доступные инструменты

### `get_ip_info`

Возвращает IP-адрес и информацию о сети в формате текста.

**Пример вывода (DATA=ALL):**

```
IP Address: 203.0.113.42
Location: Amsterdam, Netherlands
City: Amsterdam
Region: North Holland
Country: The Netherlands
ISP: TimeWeb Ltd.
Timezone: Europe/Amsterdam
Coordinates: 52.3759, 4.8975
Source: ifconfig.co
```

**Пример вывода (DATA=IP):**

```
203.0.113.42
```

### `get_ip_json`

Возвращает ту же информацию в структурированном JSON для программного использования.

**Пример вывода (DATA=ALL):**

```json
{
  "ip": "203.0.113.42",
  "city": "Amsterdam",
  "region": "North Holland",
  "country": "The Netherlands",
  "countryCode": "NL",
  "location": "Amsterdam, The Netherlands",
  "isp": "TimeWeb Ltd.",
  "timezone": "Europe/Amsterdam",
  "lat": 52.3759,
  "lon": 4.8975,
  "source": "ifconfig.co"
}
```

**Пример вывода (DATA=IP):**

```json
{
  "ip": "203.0.113.42",
  "source": "checkip.amazonaws.com"
}
```

## Примеры использования

После настройки вы можете спросить Claude:

- "Какой у меня сейчас IP-адрес?"
- "Проверь мою сетевую информацию"
- "Подключён ли я через VPN? Проверь моё местоположение."
- "Какого провайдера я сейчас использую?"

## Технические детали

- **Нет внешних зависимостей** для HTTP-запросов - используется нативный fetch Node.js
- **Автоматическое переключение** между несколькими сервисами для надёжности
- **5 секунд таймаут** на каждый сервис для быстрых ответов
- **Совместимость с Node.js 18+** (нативная поддержка fetch)
- **Настраивается через переменные окружения** - опции DATA и SOURCE

## Требования

- Node.js 18.0.0 или выше
- Интернет-соединение

## Репозиторий

[https://github.com/valderan/2ip-mcp](https://github.com/valderan/2ip-mcp)

## Разработка

```bash
# Клонировать репозиторий
git clone https://github.com/valderan/2ip-mcp.git
cd 2ip-mcp

# Установить зависимости
npm install

# Собрать TypeScript
npm run build

# Запустить локально
npm start

# Режим разработки (сборка + запуск)
npm run dev
```

## Лицензия

MIT

## Участие в разработке

Приветствуются любые пожелания! Не стесняйтесь отправлять Pull Request.

1. Сделайте форк репозитория
2. Создайте ветку функции (`git checkout -b feature/amazing-feature`)
3. Зафиксируйте изменения (`git commit -m 'Add some amazing feature'`)
4. Отправьте в ветку (`git push origin feature/amazing-feature`)
5. Откройте Pull Request
