interface Expense {
	id: number;
	ammount: number;
	description: string;
	created_at: string;
	updated_at: string;
}

function displayExpenses(): void {
	console.log("ID  Date        Description  Amount");
	for (const element of expenses) {
		const formatedDate: string = element.created_at.slice(0, 10);
		console.log(
			`${element.id}   ${formatedDate}  ${element.description}  ${element.ammount}`,
		);
	}
}

function displaySummary(): void {
	let summary: number = 0;
	for (const element of expenses) {
		summary += element.ammount;
	}
	console.log(`Total expenses: ${summary}`);
}

async function deleteExpense(id: number): Promise<void> {
	const foundExpense = expenses.find((element) => element.id === id);
	if (foundExpense !== undefined) {
		const index = expenses.findIndex((item) => item.id === id);
		if (index !== -1) {
			expenses.splice(index, 1);
			await Bun.write("expenses.json", JSON.stringify(expenses, null, 2));
			console.log(`Expense ID ${id} successfully deleted.`);
		}
	} else {
		console.log("This expense doesn't exist.");
	}
}

async function updateExpense(id: number, argv: Array): Promise<void> {
	const foundExpense = expenses.find((element) => element.id === id);
	if (foundExpense !== undefined) {
		const index = expenses.findIndex((item) => item.id === id);
		if (index !== -1) {
			if (argv.includes("--description") && argv.includes("--amount")) {
				// a finaliser
			} else if (argv.includes("--description") && !argv.includes("--amount")) {
				const description: string = argv[6];
				if (typeof description === "string") {
					const now = new Date();
					const nowInString = now.toISOString();
					foundExpense.description = description;
					foundExpense.updated_at = nowInString;
					await Bun.write("expenses.json", JSON.stringify(expenses, null, 2));
					console.log(`Expense ID ${id} description successfully updated.`);
				} else {
					console.log("Amount must be a valid string.");
				}
			} else if (argv.includes("--amount") && !argv.includes("--description")) {
				const amount: number = Number(argv[6]);
				if (!Number.isNaN(amount)) {
					const now = new Date();
					const nowInString = now.toISOString();
					foundExpense.ammount = amount;
					foundExpense.updated_at = nowInString;
					await Bun.write("expenses.json", JSON.stringify(expenses, null, 2));
					console.log(`Expense ID ${id} amount successfully updated.`);
				} else {
					console.log("Amount must be a valid number.");
				}
			}
		}
	} else {
		console.log("This expense doesn't exist.");
	}
}

const argv: Array<string> = Bun.argv;
let expenses: Array<Expense> = [];
let expenseID: number;

// Loading existant data
const expenseFile = Bun.file("expenses.json");
if (await expenseFile.exists()) {
	expenses = await expenseFile.json();
} else {
	await Bun.write("expenses.json", JSON.stringify(expenses, null, 2));
}

// determinate next taskId available
if (expenses.length >= 1) {
	expenseID = Math.max(...expenses.map((obj) => obj.id)) + 1;
} else {
	expenseID = 1;
}

if (argv[2] !== undefined) {
	const command: string = argv[2];
	switch (command) {
		case "add":
			if (argv[3] === "--description") {
				if (typeof argv[4] === "string") {
					const cleanedArgv: string = argv[4].trim();
					if (cleanedArgv !== "") {
						if (argv[5] === "--amount") {
							const amount = Number(argv[6]);
							if (!Number.isNaN(amount)) {
								const now = new Date();
								const nowInString = now.toISOString();
								const newExpense: Expense = {
									id: expenseID,
									ammount: amount,
									description: argv[4],
									created_at: nowInString,
									updated_at: nowInString,
								};
								expenses.push(newExpense);
								await Bun.write(
									"expenses.json",
									JSON.stringify(expenses, null, 2),
								);
								console.log(`Expense added successfully (ID: ${expenseID})`);
								expenseID++;
							} else {
								console.log("amount must be a valid number.");
							}
						} else {
							console.log("missing --amount argument.");
						}
					} else {
						console.log("The description cannot be empty.");
					}
				} else {
					console.log("The description must be a string.");
				}
			} else {
				console.log(
					"When adding an expense, the --description option must be present.",
				);
			}
			break;
		case "list":
			displayExpenses();
			break;
		case "summary":
			if (argv.length < 4) {
				displaySummary();
			} else {
				// A compléter
			}
			break;
		case "delete":
			if (argv[3] === "--id") {
				const id: number = Number(argv[4]);
				if (!Number.isNaN(id)) {
					if (Number.isInteger(id)) {
						deleteExpense(id);
					} else {
						console.log("ID must be an integer.");
					}
				} else {
					console.log("ID must be a valid number.");
				}
			} else {
				console.log("missing --id argument");
			}
			break;
		case "update":
			if (argv[3] === "--id") {
				const id: number = Number(argv[4]);
				if (!Number.isNaN(id)) {
					if (Number.isInteger(id)) {
						if (argv[5] === "--description" || argv[5] === "--amount") {
							updateExpense(id, argv);
						} else {
							console.log("missing arguments");
						}
					} else {
						console.log("ID must be an integer.");
					}
				} else {
					console.log("ID must be a valid number.");
				}
			} else {
				console.log("missing --id argument");
			}
			break;
		default:
			console.log("Unknow command.");
			break;
	}
}
