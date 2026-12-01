# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

Сделайте **один форк** этого репозитория в свой аккаунт. В нём вы напишете первый UI-тест, затем примените Page Object и выполните лабораторную. Готовых решений в исходной заготовке нет.

Все задания доступны заранее для подготовки. **Сейчас выполняйте и сдавайте только первую практику по автоматизации UI.** Архитектуру и лабораторную можно изучить заранее; к их выполнению и сдаче переходите после соответствующих занятий и объявления преподавателя. Продолжайте работу в этом же форке.

## Задания

| Задание | Когда выполнять | Что нужно сделать | Результат |
| --- | --- | --- | --- |
| [Практика по автоматизации UI](docs/01-first-test.md) | **Сейчас** | Проверить ошибки пустой формы входа | Один тест с двумя проверками |
| [Практика по архитектуре](docs/02-architecture.md) | **Для ознакомления — следующее занятие** | После изучения ООП и архитектуры перенести первый тест на Page Object и добавить два сценария | Три независимых теста, helper и настройки |
| [Лабораторная работа](docs/03-laboratory.md) | **Для ознакомления — после блока практик** | Проверить создание объявлений и избранное, реализовать подготовку и очистку данных | Ещё минимум 12 UI-тестов, включая пять негативных; максимум 15 баллов |

Каталоги pages, helpers, configs и fixtures создавайте по мере выполнения соответствующих заданий. Для первой практики достаточно tests/empty-login.spec.js.

## Подготовка

1. Установите [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads). Используйте WebStorm или VS Code.
2. На странице [qa-course-avito/web-tests-student](https://github.com/qa-course-avito/web-tests-student) нажмите **Fork**, выберите свой аккаунт и затем **Create fork**.
3. В своём форке нажмите **Code** и скопируйте HTTPS-адрес. Клонируйте именно свой репозиторий:

```bash
git clone https://github.com/YOUR_GITHUB_LOGIN/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
```

В команде замените YOUR_GITHUB_LOGIN на свой GitHub-логин. Если при создании форка изменили имя репозитория, используйте его адрес и название папки. Для отправки изменений настройте [аутентификацию GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).

Для теста «Вход через API» нужен учебный аккаунт Testboard в локальном .env — см. раздел «Настройка учебного аккаунта». Фотография assets/test-photo.png подготовлена для лабораторной.

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# Тесты практики
npm test -- tests/practice

# Один тест по имени
npm test -- tests/practice -g 'Пустая форма'

# Проверка независимости: весь набор три раза
npm test -- tests/practice --repeat-each=3

# Запуск с видимым браузером
npm test -- --headed

# Пошаговая отладка в Playwright Inspector
npm test -- --debug

# Интерактивный режим Playwright
npm test -- --ui

# Открыть HTML-отчёт после запуска
npm run report
```

В исходной заготовке tests/empty-login.spec.js оставлен throw с сообщением TODO. До реализации сценария запуск завершится этой ошибкой. Замените заготовку своим тестом и удалите throw. После практики по архитектуре тест перенесён в tests/practice/login.spec.js, а старая заготовка удалена.

При падении Playwright сохраняет screenshot и trace в test-results. В HTML-отчёте можно открыть trace; локально его также можно посмотреть командой `npx playwright show-trace`, указав путь к trace.zip. Результаты запусков и данные сессии исключены из Git.

## Первая практика

В [tests/empty-login.spec.js](tests/empty-login.spec.js) реализуйте **один test()**:

1. Откройте главную страницу.
2. Откройте форму входа.
3. Отправьте форму с пустыми email и паролем.
4. Проверьте сообщения **«Email обязателен»** и **«Пароль обязателен»**.

Все пять TODO относятся к одному тесту. Локаторы найдите самостоятельно в DevTools. Подробности и критерии готовности — в [задании первой практики](docs/01-first-test.md).

## Структура проекта

```text
web-tests-student/
├─ pages/                 Page Object: локаторы и действия, без проверок
│  ├─ basePage.js         хранит page текущего теста, open(path)
│  ├─ mainPage.js         главная: open(), openLogin(), openProfile() через меню пользователя
│  ├─ loginPopupPage.js   попап входа: submit(), openRegistration(), локаторы ошибок email и пароля
│  ├─ registerPage.js     форма регистрации: register(user)
│  └─ profilePage.js      профиль: заголовок и email пользователя
├─ helpers/
│  ├─ auth.js             login() — вход через POST /api/v1/auth/login; applyAuthToLocalStorage() — запись сессии в localStorage
│  └─ testData.js         generateUser() — уникальные данные для регистрации
├─ fixtures/
│  └─ auth.fixture.js     фикстура authedPage — страница с сессией учебного аккаунта
├─ configs/
│  └─ environment.js      baseURL (BASE_URL или https://testboard.avito.com) и loadCredentials() из .env
├─ tests/practice/
│  └─ login.spec.js       сценарии практики
├─ .env.example           образец локального .env
└─ playwright.config.js   use.baseURL берётся из configs/environment.js
```

## Практика по архитектуре

В [tests/practice/login.spec.js](tests/practice/login.spec.js) три независимых теста, каждый в новом контексте браузера:

| Тест | Фикстура | Что проверяет |
| --- | --- | --- |
| Пустая форма | page | После отправки пустой формы входа видны «Email обязателен» и «Пароль обязателен» |
| Вход через API | authedPage | После входа через API в профиле, открытом через меню, указан email из .env |
| Регистрация (★) | page | Новый пользователь регистрируется через форму, в его профиле виден введённый email |

### Настройка учебного аккаунта

Тесту «Вход через API» нужен учебный аккаунт Testboard. Зарегистрируйтесь на сайте и создайте локальный .env:

```bash
cp .env.example .env
# заполните E2E_USER_EMAIL и E2E_USER_PASSWORD
```

Файл .env исключён из Git, в репозитории хранится только .env.example.

## Сохранение работы

После выполнения задания проверьте состав изменений, создайте коммит и отправьте его в свой форк:

```bash
git status
git add pages helpers fixtures configs tests README.md .env.example playwright.config.js
git commit -m "Apply Page Object and API login"
git push origin main
git rev-parse HEAD
```

Преподавателю передайте ссылку на свой форк и SHA коммита текущего задания. Сохраните тест и продолжайте работу в этом же репозитории после следующих занятий; повторный форк не нужен. Для следующих заданий добавляйте в коммит созданные модули и тесты.

В Git не должны попадать .env, пароли, токены, сохранённые сессии, node_modules и результаты запусков. Перед отправкой проверяйте `git diff --cached`.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object — к практике по архитектуре](https://playwright.dev/docs/pom)
- [Спецификация API Testboard — к лабораторной](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)
