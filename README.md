# PocketWise-Personalized-Expense-UPI-Companion

**Interview Preparation – Technical Documentation & Curious Interviewer Q&A**

**Technology:** React Native, Expo, TypeScript, SQLite, Expo Camera, Android UPI Deep Linking

---

# PART 1 – PROJECT INTRODUCTION

## 1. What is MyWallet?

MyWallet is an Android-first, offline-first personal expense and budget management application developed to manage monthly income through category-wise budgets and track expenses through UPI payment workflows.

The main objective is to give users better control over their spending by allocating money to different categories and ensuring that expenses are recorded against the appropriate category.

Instead of maintaining expenses manually in a notebook or spreadsheet, users can create budgets, scan UPI QR codes, initiate payments through compatible UPI applications, and maintain transaction records locally.

The application is designed for personal use. Each installation maintains its own independent wallet and local database.

## 2. What problem does MyWallet solve?

Traditional UPI applications primarily help users transfer money. They do not necessarily enforce the user's personal monthly budget or organize spending according to predefined expense categories.

For example:

Suppose a person has a monthly income of ₹30,000.

They allocate:
- Food: ₹6,000
- Rent: ₹10,000
- Shopping: ₹3,000
- Travel: ₹3,000
- Savings and other expenses: ₹8,000

Without a dedicated budgeting mechanism, the user may accidentally spend more than the allocated amount on shopping or food.

MyWallet addresses this problem through:

1. Category-wise budget allocation.
2. Category-specific spending.
3. Available balance calculation.
4. UPI QR-based payment initiation.
5. Manual payment-result confirmation.
6. Local transaction persistence.
7. Historical data preservation as a design requirement.

**Core problem statement:**

"How can an individual manage monthly spending through predefined category budgets while keeping payment initiation convenient and maintaining an independent, offline-accessible transaction history?"

## 3. Project objectives

- Provide a simple personal finance dashboard.
- Allow users to create and manage expense categories.
- Allocate budgets to individual categories.
- Prevent spending beyond a category's available budget.
- Scan UPI QR codes and extract payment information.
- Initiate payments through compatible UPI applications.
- Record successful payments against the selected category.
- Avoid duplicate transaction recording.
- Store financial data locally without depending on a backend server.

## 4. Project scope

The application was designed as an Android-first personal wallet.

It does not require:
- A centralized backend.
- Cloud database.
- User authentication server.
- Microservices.
- External transaction-processing infrastructure.

Each device has its own private wallet and SQLite database.

---

# PART 2 – TECHNOLOGY STACK

## 5. Technologies and why they were selected

### React Native

React Native is a framework for developing mobile applications using JavaScript or TypeScript and React concepts.

**Why did we use it?**

- Build Android applications using React-based development.
- Reusable UI components.
- Manage application state using React hooks.
- Avoid developing the complete UI separately using native Android technologies.

**How was it used?**

The application uses:
- Functional components.
- `useState` for UI state.
- `useEffect` for database loading and application lifecycle listeners.
- `useRef` for persistent mutable payment-flow flags.
- `FlatList` for rendering category cards.
- `Modal`-based components for payment and budget workflows.
- `StyleSheet` for styling.

### Expo

Expo provides development and build tooling around React Native.

**Why did we use it?**

- Simplifies React Native development.
- Provides access to native device capabilities through supported modules.
- Simplifies configuration and Android builds.
- Supports EAS Build for generating APKs.

**How was it used?**

- Expo project configuration.
- Expo SQLite integration.
- Expo Camera integration.
- Native plugin configuration.
- EAS Preview APK generation.

### TypeScript

TypeScript adds static typing to JavaScript.

**Why did we use it?**

Financial applications handle important information such as amounts, categories, transaction IDs, and payment details.

Using types helps catch incompatible data structures during development.

Examples from the application:

`Category`

- id
- name
- budgetPaise
- spentPaise

`Transaction`

- id
- categoryId
- categoryName
- amountPaise
- payeeName
- upiId
- createdAt

`UPIPayment`

Represents the parsed payment information obtained from a UPI QR code.

**Benefits:**
- Better code readability.
- Compile-time type checking.
- Easier component integration.
- Fewer accidental data-type mistakes.

### SQLite – Local Database

SQLite is a lightweight relational database that runs locally within the application environment.

**Why did we use SQLite instead of PostgreSQL or MongoDB?**

MyWallet initially required independent local data for each installation.

There was no requirement for:
- Centralized data sharing.
- Multiple devices accessing the same account.
- Remote queries.
- Server-side processing.

SQLite was suitable because:
- It is embedded.
- It does not require a separate database server.
- It supports relational tables.
- It provides persistent local storage.
- It works offline.

**Implementation:**

We used `expo-sqlite`.

The database is initialized using:

`SQLiteProvider`

Database name:

`mywallet.db`

Database initialization is connected through:

`initializeDatabase`

The application accesses the database using:

`useSQLiteContext()`

Repositories handle operations such as saving, retrieving, and deleting categories and recording payments.

### Expo Camera

Used for scanning UPI QR codes.

The camera module provides QR scanning functionality through the device camera.

The scanned QR content is passed to the UPI parser.

### Android UPI Deep Linking

UPI applications can be opened using a payment URI.

Example:

`upi://pay?pa=merchant@upi&pn=Merchant&am=100&cu=INR`

Important parameters:

- `pa`: Payee UPI ID.
- `pn`: Payee name.
- `am`: Amount.
- `cu`: Currency.

The application constructs the payment URI and launches an installed UPI application.

Google Pay was preferred, but the implementation direction avoids depending exclusively on one payment provider.

Compatible UPI applications such as PhonePe, Paytm and BHIM can be used through the generic UPI payment flow, subject to Android app availability and compatibility.

### EAS Build

EAS Build is Expo's cloud-based application build service.

It was used to generate an Android Preview APK.

Confirmed build details:
- Expo SDK 58.
- Version 1.0.0.
- Android APK build.
- Application ID: `com.sarthakbante.mywallet`.

The Preview APK build completed successfully.

---

# PART 3 – ARCHITECTURE

## 6. Why did we choose Modular Monolith + Clean Architecture?

MyWallet does not need microservices because it is a small, single-user, offline-first application.

Introducing multiple services would increase complexity without solving an actual requirement.

We therefore chose a modular application architecture.

### Modular Monolith

The application runs as one deployable mobile application but separates responsibilities into feature modules.

Examples:

- Dashboard
- Category Management
- Budget Management
- Payment
- QR Scanning
- Transactions
- Analytics
- Monthly Budget Cycle

### Clean Architecture

The architectural direction separates responsibilities into layers.

**Presentation Layer**

Responsible for:
- Screens.
- UI components.
- Modals.
- User interactions.
- Displaying application state.

**Domain Layer**

Responsible for:
- Business rules.
- Budget validation.
- Payment eligibility.
- Category-related calculations.
- Transaction rules.

**Data Layer**

Responsible for:
- Repositories.
- Database access.
- Data persistence.
- Retrieving saved information.

**Infrastructure / External Integration**

Responsible for:
- SQLite integration.
- Camera access.
- Android UPI deep linking.
- Device lifecycle integration.

### Why separate these responsibilities?

Suppose we change how UPI applications are launched.

We should not need to rewrite the dashboard or category components.

Similarly, if we change the database implementation later, the UI should not need to know the internal database queries.

This separation improves maintainability, testing and extensibility.

**Important implementation distinction:** The retrieved App.tsx shows the actual use of separate components, utility functions, service functions, types and database repositories. The complete formal Clean Architecture separation should not be claimed as fully implemented without reviewing the remaining source files.

---

# PART 4 – APPLICATION WORKFLOW

## 7. Main application workflow

1. User opens MyWallet.
2. SQLite database is initialized.
3. Existing categories are retrieved.
4. Dashboard displays total available balance.
5. User creates or selects an expense category.
6. User selects Pay.
7. QR scanner opens.
8. User scans a UPI QR code.
9. QR content is parsed.
10. Payment review screen displays the payment information.
11. The amount is validated against the category's available balance.
12. User initiates payment.
13. The UPI application opens with prefilled payment details.
14. User completes or cancels payment in the external UPI application.
15. User returns to MyWallet.
16. Payment-result confirmation is displayed.
17. User manually confirms success or failure.
18. On success, the transaction is saved in SQLite.
19. Category information is reloaded.
20. Dashboard reflects the updated balance.

**Important:** The application does not independently verify the bank transaction through an official payment-provider callback. Payment success is manually confirmed by the user. This distinction is important in interviews.

---

# PART 5 – CATEGORY AND BUDGET MANAGEMENT

## 8. Category data structure

A category contains:

- Unique category ID.
- Category name.
- Allocated budget.
- Total amount spent.

Example:

| Field | Example |
|---|---|
| id | 1733651000000 |
| name | Food |
| budgetPaise | 500000 |
| spentPaise | 120000 |

The values are stored in paise rather than rupees.

₹5,000 = 500,000 paise.

## 9. Why store money in paise instead of floating-point rupees?

Floating-point numbers can introduce precision problems.

For example, decimal calculations may produce unexpected results because many decimal fractions cannot be represented exactly in binary floating-point format.

Financial calculations should use integer minor units.

Therefore:

₹100.50 becomes 10,050 paise.

This allows exact integer addition and subtraction for amounts represented in paise.

Conversion:

Rupees = Paise / 100

## 10. How is available balance calculated?

Formula:

Available Balance = Budget - Spent Amount

Example:

Allocated budget = ₹5,000

Spent = ₹1,200

Available = ₹3,800

In the dashboard, the total available category balance is calculated by summing the remaining balances of all categories.

Conceptually:

`totalBalance = SUM(category.budgetPaise - category.spentPaise)`

## 11. Category creation workflow

When a user creates a category:

1. A new category object is created.
2. A unique ID is generated using a timestamp.
3. Category name is assigned.
4. Budget is stored in paise.
5. Spent amount starts at zero.
6. The category is saved through the category repository.
7. React state is updated.
8. The creation modal closes.

The actual App.tsx uses:

`handleAddCategory()`

and:

`saveCategory(db, newCategory)`

## 12. Category deletion

The application first asks for confirmation before deleting a category.

It displays the remaining balance that will be removed.

After confirmation:
- Database deletion is performed.
- React state is updated.
- Errors are caught and displayed to the user.

This avoids accidental deletion.

---

# PART 6 – UPI QR SCANNING

## 13. How does UPI QR scanning work?

UPI QR codes contain payment-related information.

A typical UPI payment QR contains a URI beginning with:

`upi://pay`

The scanner reads the QR code and returns the decoded string.

The application passes that string to:

`parseUPIQR(data)`

The parser extracts information such as:

- Payee UPI ID.
- Payee name.
- Amount, if available.

The parsed result is represented by the `UPIPayment` type.

The scanner and payment workflow are kept as separate components.

### Why separate QR scanning and payment logic?

QR scanning and payment initiation have different responsibilities.

QR scanning:
- Accesses the camera.
- Reads QR content.
- Validates and parses data.

Payment:
- Validates the amount.
- Constructs the UPI URI.
- Launches an external payment application.
- Handles the user's return to MyWallet.

Keeping them separate makes the application easier to maintain.

## 14. What happens if an invalid QR code is scanned?

The parsing operation is wrapped in a try-catch block.

If parsing fails:
- Scanner is closed.
- Error is caught.
- User sees an invalid QR message.
- Payment review is not opened.

This prevents malformed QR content from entering the payment workflow.

---

# PART 7 – UPI PAYMENT INTEGRATION

## 15. How does the application initiate a UPI payment?

After scanning and reviewing the payment information:

1. User confirms the amount.
2. The application constructs a UPI URI.
3. A unique payment-attempt ID is generated.
4. The payment amount is stored in application state.
5. The review modal closes.
6. The UPI launch flag is enabled.
7. The URI is passed to `launchUPIPayment()`.

The relevant service functions are:

- `buildUPIPaymentURI()`
- `launchUPIPayment()`

This separates payment URI construction from the main UI.

## 16. Does MyWallet directly process money?

No.

MyWallet does not directly debit a bank account.

It prepares a UPI payment request and opens a compatible external UPI application.

The external payment application handles the actual payment authorization and transaction.

MyWallet maintains its own budgeting and transaction-recording logic.

## 17. How does MyWallet detect when the user returns from the UPI application?

This is one of the important implementation details.

The application uses React Native's:

`AppState`

AppState provides information about whether the application is active, inactive or in the background.

The application registers:

`AppState.addEventListener("change", ...)`

It tracks the previous application state using:

`useRef`

When the user returns from the external UPI application:

- Previous state is checked.
- Next state is checked.
- If the app transitions from background/inactive to active and a payment launch was initiated, the payment-result modal is displayed.

The application removes the AppState listener during cleanup.

### Why is this necessary?

When an external UPI application opens, MyWallet may move into the background.

After payment interaction, the user returns to MyWallet.

The app needs to recognize that return and resume the payment workflow.

**Important:** Returning to MyWallet does not prove that the payment succeeded. It only means the user returned to the application.

---

# PART 8 – PAYMENT RESULT HANDLING

## 18. How is a successful payment recorded?

When the user manually selects success:

1. The application checks whether the result has already been processed.
2. It validates the selected category.
3. It validates the payment amount.
4. It validates the payment-attempt ID.
5. It constructs a transaction object.
6. It calls `recordPayment()`.
7. On successful persistence, it closes the result modal.
8. It reloads categories from SQLite.
9. It updates the dashboard.

The transaction contains:

- Transaction ID.
- Category ID.
- Category name.
- Amount in paise.
- Payee name.
- UPI ID.
- Creation timestamp.

## 19. How does the application prevent duplicate transaction recording?

This is an important problem-solving example.

Imagine the user taps the success button multiple times.

Without protection, the same payment might be recorded more than once.

We introduced two important mechanisms.

**Mechanism 1 – Processing flag**

`paymentResultProcessed`

This is maintained using `useRef`.

Before processing a result, the application checks the flag.

If it is already true, the function returns without recording another transaction.

**Mechanism 2 – Unique payment-attempt ID**

A payment attempt receives a unique identifier.

The same ID is retained when transaction persistence fails and the user retries.

This helps avoid generating a new transaction identity for the same payment attempt.

The database repository should also enforce transaction ID uniqueness for durable duplicate protection.

## 20. What happens if transaction saving fails?

The application:
- Catches the database error.
- Resets the processing flag.
- Retains the same payment-attempt ID.
- Displays a payment-recording error.
- Allows the user to retry without generating a new attempt ID.

This is important because the external payment may have succeeded even if local transaction recording failed.

## 21. What happens when payment fails?

If the user manually selects failed:

- The payment is marked as processed in the UI flow.
- The payment-attempt ID is cleared.
- The result modal closes.
- No transaction is saved.
- The category balance remains unchanged.

## 22. What about pending payments?

A pending payment must not be treated as a confirmed success.

The application does not have a verified bank-status integration.

The safe approach is to avoid recording pending transactions as successful.

A manual confirmation workflow is not equivalent to verified payment reconciliation.

Never claim that MyWallet automatically detects the bank's success, failure or pending state.

---

# PART 9 – REACT HOOKS AND STATE MANAGEMENT

## 23. Why did we use useState?

`useState` manages values that affect the UI.

Examples:
- Categories.
- Modal visibility.
- Selected category ID.
- Scanner visibility.
- Parsed payment information.
- Payment amount.
- Payment-result visibility.

When these values change, React re-renders the affected UI.

## 24. Why did we use useEffect?

`useEffect` handles side effects.

In MyWallet it is used for:

- Loading categories from SQLite when the application content mounts.
- Registering the application lifecycle listener.
- Removing the listener when the component unmounts.

## 25. Why did we use useRef instead of useState for payment flags?

`useRef` stores mutable values that persist across renders without causing a re-render when changed.

Examples:

- `paymentAttemptId`
- `paymentLaunchStarted`
- `previousAppState`
- `paymentResultProcessed`

These values are primarily used internally by the payment workflow rather than for rendering UI.

---

# PART 10 – DATABASE AND PERSISTENCE

## 26. How is SQLite connected to React components?

The application wraps its content using:

`SQLiteProvider`

It provides the database connection through the React context.

Inside the content component:

`useSQLiteContext()`

returns the database instance.

The instance is passed to repository methods.

Examples:

- `saveCategory(db, category)`
- `getCategories(db)`
- `deleteCategory(db, categoryId)`
- `recordPayment(db, transaction)`

This avoids directly placing all SQL operations inside UI components.

## 27. What is the repository pattern?

The repository pattern separates data-access logic from application logic.

For example:

The UI does not need to know how a category is inserted into SQLite.

It calls:

`saveCategory(db, newCategory)`

The repository handles the database operation.

Benefits:
- Better separation of concerns.
- Easier maintenance.
- Less database-related code in components.
- Easier future database changes.

---

# PART 11 – IMPORTANT DESIGN DECISIONS

## 28. Why no backend?

The application initially targets independent personal wallets.

A centralized server would add:
- Hosting costs.
- Authentication.
- API development.
- Network dependency.
- Security and maintenance overhead.

Those requirements were not necessary for the initial use case.

## 29. Why not microservices?

Microservices are useful when independently deployable services, independent scaling, distributed teams or separate operational boundaries justify the additional complexity.

MyWallet is a local mobile application with no initial backend.

A microservices architecture would be unnecessary overengineering.

## 30. Why not store all transaction data in React state?

React state is temporary application memory.

When the app is terminated, in-memory state is lost.

SQLite provides persistent storage.

Therefore:
- SQLite is the persistent source of data.
- React state is used to display the current data.
- Data is reloaded from SQLite when necessary.

## 31. Why refresh categories after a successful payment?

The database is the persistent source of truth.

After a payment is saved, categories are reloaded from SQLite so the dashboard reflects the persisted values rather than relying only on manually calculated UI state.

---

# PART 12 – DEVELOPMENT AND BUILD

## 32. Development environment

- Windows 11.
- HP Victus laptop.
- Visual Studio Code.
- React Native and Expo.
- Android physical-device testing.
- EAS Build.

The development approach avoided depending on an Android emulator.

## 33. Native module configuration

The application required Expo Camera and Expo SQLite.

The project configuration included:
- `expo-camera` plugin.
- `expo-sqlite` integration.
- Camera permission description.
- Android package identifier.

The Expo Doctor validation completed successfully with 20/20 checks during setup.

## 34. APK generation issue

The globally available EAS CLI command was not working as expected.

Instead of relying on the global command, we used:

`npx eas-cli`

The Android Preview APK build subsequently completed successfully.

The build used:
- Expo SDK 58.
- Version 1.0.0.
- Android APK build type.

---

# PART 13 – IMPORTANT PROBLEMS AND SOLUTIONS

## 35. Problem: Financial calculation precision

**Problem:** Floating-point calculations can introduce precision errors in financial amounts.

**Solution:** Represent money using integer paise.

**Interview explanation:** We used integer minor units rather than floating-point rupees to make monetary calculations predictable.

## 36. Problem: UPI QR may contain incomplete or invalid data

**Problem:** Not every scanned QR code is a valid UPI payment QR.

**Solution:** Parse the QR content using a dedicated utility and handle parsing failures using try-catch.

**Interview explanation:** We separated QR parsing from payment initiation and prevented invalid data from reaching the payment-review workflow.

## 37. Problem: External UPI application changes the app lifecycle

**Problem:** MyWallet goes into the background when another payment application opens.

**Solution:** Track lifecycle transitions through React Native AppState and show the payment-result screen when the user returns.

## 38. Problem: Duplicate payment recording

**Problem:** Repeated success-button interactions could create duplicate transaction records.

**Solution:**
- Processing flag through useRef.
- Unique payment-attempt ID.
- Database-level unique ID constraint as the durable protection mechanism.

## 39. Problem: Payment succeeds but local recording fails

**Problem:** External payment and local database persistence are separate operations.

**Solution:**
- Catch database errors.
- Retain the same payment-attempt ID.
- Allow retry.
- Do not generate a new transaction ID for the same attempt.

**Important:** A local database retry cannot itself prove whether the external bank payment succeeded. The user must verify the payment before confirming it again.

## 40. Problem: Data lost when application closes

**Problem:** React state alone does not persist data.

**Solution:** Store categories and transactions in SQLite and reload categories from the database when the application starts.

## 41. Problem: Too much logic inside UI components

**Problem:** Database operations, QR parsing and UPI URI construction should not all be mixed with UI rendering.

**Solution:** Separate:
- Components.
- Utility functions.
- Services.
- Types.
- Database repositories.

This makes responsibilities easier to understand and maintain.

---

# PART 14 – CURIOUS INTERVIEWER QUESTIONS AND ANSWERS

## A. Project Fundamentals

**Q1. Explain your project in two minutes.**

MyWallet is an offline-first Android personal budgeting application developed using React Native, Expo, TypeScript and SQLite.

It allows users to create expense categories, allocate budgets, track category-wise spending and initiate UPI payments by scanning QR codes.

The application parses UPI QR information, validates the payment against the selected category's available balance and opens a compatible external UPI application.

After returning, the user manually confirms the payment result, and successful payments are recorded in SQLite.

The main focus was category-based expense control, offline persistence and a simple payment workflow.

**Q2. Why did you develop this project?**

I wanted to solve the practical problem of managing monthly expenses and controlling spending across different categories.

A normal UPI application facilitates payments, but it does not necessarily enforce my personal category budgets.

I wanted to combine budget management with convenient UPI payment initiation.

**Q3. What is the most interesting feature?**

The combination of QR scanning, payment URI generation, external UPI application launching, lifecycle handling and transaction persistence.

**Q4. What was your biggest technical challenge?**

Managing the payment workflow across two separate applications while ensuring that returning from the external payment application did not automatically create an incorrect transaction.

We handled the application lifecycle separately from the user's manual payment-result confirmation and introduced duplicate-processing protection.

## B. Technology Questions

**Q5. Why React Native instead of native Android development?**

React Native allowed me to develop the application using TypeScript and React concepts, with reusable components and hooks.

Expo also simplified development and build configuration.

**Q6. Why Expo instead of React Native CLI?**

Expo simplified access to supported native modules, project configuration and application builds.

For this application, it reduced unnecessary native setup complexity.

**Q7. What is Expo?**

Expo is a development platform and toolchain built around React Native that simplifies building, testing and deploying mobile applications.

**Q8. Is React Native a programming language?**

No. React Native is a framework. We used TypeScript as the programming language.

**Q9. Why TypeScript?**

It provides static type checking and helps catch data-structure and type-related mistakes during development.

**Q10. What is SQLite?**

SQLite is an embedded relational database that stores data locally without requiring a separate database server.

**Q11. Why not Firebase?**

Firebase would introduce a cloud dependency and centralized data infrastructure that the initial application did not require.

**Q12. Why not PostgreSQL?**

PostgreSQL is generally used as a server-based relational database. SQLite better matched our local-only requirement.

## C. Architecture Questions

**Q13. Explain Modular Monolith.**

A Modular Monolith is one deployable application divided into logical modules with separate responsibilities.

MyWallet runs as one mobile application but separates dashboard, category, payment, scanning and data-access responsibilities.

**Q14. Why not microservices?**

There was no independent backend service to scale or deploy. Microservices would add network communication, deployment and operational complexity without providing meaningful benefits.

**Q15. What is Clean Architecture?**

Clean Architecture separates application responsibilities into layers so that business rules are not tightly coupled to UI or infrastructure.

**Q16. What is the repository pattern?**

It provides an abstraction between application logic and data-access logic.

Instead of writing SQL directly inside UI components, we use repository functions to perform database operations.

**Q17. What is the difference between service and repository?**

A service handles application operations or integrations, such as constructing and launching a UPI payment request.

A repository handles persistence and data retrieval, such as saving a category or transaction.

## D. React Questions

**Q18. What is useState?**

It is a React hook used to maintain component state and trigger re-renders when that state changes.

**Q19. What is useEffect?**

It is used to perform side effects such as database loading and registering lifecycle listeners.

**Q20. What is useRef?**

It stores a mutable value across renders without triggering a component re-render when the value changes.

**Q21. Why useRef for duplicate protection?**

The duplicate-processing flag is an internal control value. It does not need to be displayed in the UI, so updating it should not trigger unnecessary renders.

**Q22. What is FlatList?**

FlatList is a React Native component used to efficiently render scrollable lists.

We use it to render category cards.

**Q23. Why use keyExtractor?**

It provides stable keys for list items so React can identify items during updates.

## E. Financial Logic Questions

**Q24. Why use paise?**

To avoid floating-point precision problems in monetary calculations.

**Q25. How do you calculate available balance?**

Available balance equals allocated budget minus total spending.

**Q26. How do you calculate total wallet balance?**

We sum the available balances of all categories.

**Q27. What happens if a category has zero budget?**

The business rule is that payment should not be allowed when the category has no available budget.

**Q28. How would you prevent a user from spending more than the budget?**

Validate the amount before launching the payment application:

`paymentAmountPaise <= availableBalancePaise`

The same business rule should also be enforced in the persistence/business layer to prevent invalid updates.

**Q29. Why is database validation important even if the UI validates the amount?**

UI validation alone is insufficient because application state can become stale or a different code path may bypass the UI.

Critical financial rules should be enforced at the business and data-update layers as well.

## F. UPI Questions

**Q30. What is UPI?**

Unified Payments Interface is an Indian instant payment system that enables bank-to-bank payments through compatible applications.

**Q31. What is a UPI URI?**

It is a structured URI used to communicate payment information to a compatible UPI application.

**Q32. What does pa mean?**

It represents the payee's UPI ID.

**Q33. What does pn mean?**

It represents the payee's name.

**Q34. What does am mean?**

It represents the payment amount.

**Q35. What does cu mean?**

It represents the currency, commonly INR.

**Q36. Does MyWallet process the payment itself?**

No. It initiates a payment request by opening an external UPI application. The external application handles payment authorization and processing.

**Q37. How do you know payment succeeded?**

The current implementation uses manual user confirmation after returning from the UPI application. It does not independently verify the bank transaction.

**Q38. Why is returning from the UPI application not proof of payment success?**

The user may have completed the payment, cancelled it, or encountered a failure. AppState only tells us that the user returned to MyWallet, not the bank transaction's actual status.

**Q39. What is the purpose of AppState?**

It provides application lifecycle information, such as active, inactive and background.

**Q40. What happens if no UPI application is installed?**

The launch operation should fail gracefully and the application should display an appropriate error. The exact fallback behavior should be verified in the UPI service implementation.

## G. Database Questions

**Q41. What is persistence?**

Persistence means storing information so that it remains available after an application is closed or restarted.

**Q42. What is the difference between state and database storage?**

React state is temporary in-memory application state. SQLite stores data persistently on the device.

**Q43. What is SQLiteProvider?**

It is an Expo SQLite component that provides a database connection to its child components through context.

**Q44. What is useSQLiteContext?**

It accesses the database connection provided by SQLiteProvider.

**Q45. What is database initialization?**

It is the process of preparing the database, including creating required tables or other initial structures before application operations begin.

## H. Error Handling and Reliability

**Q46. Why use try-catch?**

To handle runtime failures such as database errors, invalid QR content and UPI launch failures without crashing the user workflow.

**Q47. What happens if database saving fails?**

The application catches the error, displays an error message and retains the payment-attempt ID so that the same attempt can be retried.

**Q48. What is idempotency?**

Idempotency means that repeating the same operation does not produce additional unintended effects.

For transaction recording, the same payment attempt should not create multiple transaction records.

**Q49. Is a useRef flag enough for complete duplicate protection?**

No. It protects the current component's payment flow, but durable protection also requires a unique transaction ID constraint at the database level.

**Q50. What is a race condition?**

A race condition occurs when multiple operations execute in an order that produces an unexpected result.

For example, two payment attempts might both validate against the same available balance before either updates it.

A robust implementation must perform the balance check and update safely in the data layer, ideally within a database transaction.

---

# PART 15 – ADVANCED FOLLOW-UP QUESTIONS

These questions test whether the candidate understands the limitations of the implementation rather than only its happy path.

**Q51. What if the external payment succeeds but the application crashes before saving the transaction?**

The payment and local SQLite transaction are two separate operations.

A crash between them can leave a successful bank payment without a corresponding local record.

The user should verify the bank transaction before retrying the local recording operation.

A more robust future design would maintain a durable payment-attempt record and provide a reconciliation workflow.

**Q52. What if the user double-taps the success button?**

The processing flag prevents repeated processing within the current UI flow. A unique transaction ID at the database level should provide additional protection.

**Q53. What if two payments are initiated simultaneously against the same category?**

The available balance could become stale.

A robust implementation should validate the latest balance and update spending atomically in SQLite.

**Q54. What is a database transaction?**

A database transaction groups operations into one logical unit.

It follows ACID properties:
- Atomicity.
- Consistency.
- Isolation.
- Durability.

For example, updating category spending and inserting a transaction should ideally happen in one database transaction.

**Q55. What happens if the application is terminated while the UPI app is open?**

The in-memory payment state may be lost.

A more robust implementation would persist the payment-attempt state before launching the external application and restore it when MyWallet starts again.

**Q56. Why not automatically assume success after returning from the UPI app?**

Because returning only indicates a lifecycle transition. It does not provide a trustworthy transaction status.

**Q57. How would you make the payment flow production-grade?**

I would introduce:
- Durable payment-attempt records.
- Unique transaction constraints.
- Atomic budget updates.
- Better recovery after application termination.
- Verified payment reconciliation through a supported payment-provider integration.
- Clear separation between initiated, pending, successful and failed states.

**Q58. How would you add cloud synchronization?**

I would introduce a backend API, user authentication and server-side data ownership.

SQLite could continue to act as local storage, with a synchronization mechanism between local and remote records.

**Q59. How would you test this application?**

I would test:
- Category creation and deletion.
- Budget calculations.
- QR parsing with valid and invalid inputs.
- UPI URI construction.
- Payment amount validation.
- Duplicate transaction prevention.
- Database failures.
- Application lifecycle transitions.
- Persistence after application restart.

**Q60. What would you improve next?**

I would prioritize:
1. Durable payment-attempt recovery.
2. Stronger database-level financial consistency.
3. Reliable payment-status reconciliation.
4. Automated unit and integration testing.
5. Better transaction history and analytics.

---

# PART 16 – INTERVIEW POSITIONING

## 42. What did you personally learn?

Through MyWallet, I gained practical experience with:

- React Native component development.
- TypeScript interfaces and data modelling.
- React hooks and lifecycle management.
- Local relational database integration.
- Repository-based data access.
- QR code scanning.
- UPI URI construction and deep linking.
- External application integration.
- Error handling.
- Duplicate-processing protection.
- APK generation using EAS Build.

## 43. What makes this project different from a basic CRUD application?

It combines local persistence, financial business rules, device hardware access, QR parsing, external application integration and application lifecycle handling.

It also requires careful thinking about payment-state ambiguity and duplicate transaction prevention.

## 44. Resume project description

**MyWallet – Personal Budget & Expense Management Application**

*React Native | Expo | TypeScript | SQLite | Expo Camera | UPI Deep Linking*

- Developed an offline-first Android budgeting application using React Native, Expo and TypeScript with SQLite-based local persistence.
- Implemented category-wise budget management and available-balance calculations to organize personal spending.
- Integrated QR scanning and UPI deep linking to initiate payments through compatible external UPI applications.
- Implemented payment-result confirmation, transaction persistence and duplicate-processing safeguards using unique payment-attempt identifiers.
- Organized application functionality using reusable components, utility functions, services and database repositories.

---

# PART 17 – IMPORTANT HONESTY CHECKLIST

Before the interview, verify the actual source code for the following details:

1. Exact SQLite table definitions and constraints.
2. Whether transaction insertion and category spending updates happen atomically.
3. Whether database-level duplicate ID protection exists.
4. Exact UPI URI construction and Android app selection logic.
5. QR parser handling for missing amount, invalid scheme and special characters.
6. Exact category budget validation location.
7. Whether monthly reset and transfer logic are implemented or still planned.
8. Whether analytics screens and queries are implemented.
9. Whether failed, cancelled and pending payment states are persisted.
10. Whether the application can recover an interrupted payment after being terminated.

**Never claim automatic bank verification, guaranteed UPI success detection, cloud synchronization, complete Clean Architecture implementation or production-grade financial consistency unless the actual implementation supports those claims.**

---

# FINAL INTERVIEW STRATEGY

Understand the project in this order:

1. Problem statement and business requirements.
2. Architecture and technology selection.
3. React Native and TypeScript implementation.
4. SQLite and repository pattern.
5. Category and budget calculations.
6. QR scanning and parsing.
7. UPI URI and deep linking.
8. AppState and payment lifecycle.
9. Transaction recording and duplicate protection.
10. Error handling and future improvements.

The most important interview principle:

**Do not just explain what you implemented. Explain why you implemented it, what problem it solved, what alternative you considered, what limitation remains, and what you would improve.**

That is what separates someone who has merely used a technology from someone who understands the system they built.
