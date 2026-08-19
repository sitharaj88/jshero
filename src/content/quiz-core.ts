/* AUTO-GENERATED from legacy quiz bank — Core track quizzes */
import type { QuizBank } from "@/lib/types";

export const CORE_QUIZZES: QuizBank = {
  "basics": {
    "title": "Getting Started",
    "icon": "🌱",
    "questions": [
      {
        "q": "Which method prints a message to the console?",
        "opts": [
          "console.print()",
          "console.log()",
          "print()",
          "echo()"
        ],
        "a": 1,
        "explain": "console.log() is the standard way to print output. print() is Python, echo() is PHP!"
      },
      {
        "q": "How do you write a single-line comment in JavaScript?",
        "opts": [
          "# comment",
          "// comment",
          "<!-- comment -->",
          "/* comment */"
        ],
        "a": 1,
        "explain": "// is a single-line comment. /* */ spans multiple lines. # is Python/Shell, <!-- --> is HTML."
      },
      {
        "q": "JavaScript is case-sensitive. What does console.log(Console.log('hi')) do?",
        "opts": [
          "Prints 'hi' twice",
          "Throws an error — Console is not defined",
          "Prints 'hi' once",
          "Nothing"
        ],
        "a": 1,
        "explain": "Console (capital C) doesn't exist — only console does. It throws: 'Console is not defined'."
      },
      {
        "q": "Which of these can run JavaScript?",
        "opts": [
          "Only Chrome",
          "Any browser and Node.js",
          "Only servers",
          "Only Windows"
        ],
        "a": 1,
        "explain": "Every modern browser runs JS, and Node.js extends it to servers, CLIs, and desktops."
      }
    ]
  },
  "variables": {
    "title": "Variables & Data",
    "icon": "📦",
    "questions": [
      {
        "q": "What is the output?",
        "code": "const x = 5;\nx = 10;\nconsole.log(x);",
        "opts": [
          "10",
          "5",
          "TypeError",
          "undefined"
        ],
        "a": 2,
        "explain": "const prevents reassignment. Assigning to it throws 'Assignment to constant variable'."
      },
      {
        "q": "Which is the modern, preferred equality operator?",
        "opts": [
          "==",
          "=",
          "===",
          "equals()"
        ],
        "a": 2,
        "explain": "=== checks value AND type (strict). == converts types first, which causes surprise bugs."
      },
      {
        "q": "What does this print?",
        "code": "console.log('5' + 3);",
        "opts": [
          "8",
          "'53'",
          "TypeError",
          "NaN"
        ],
        "a": 1,
        "explain": "With +, if either operand is a string, JavaScript concatenates: '5' + 3 → '53'."
      },
      {
        "q": "Which value is NOT falsy?",
        "opts": [
          "0",
          "''",
          "[]",
          "null"
        ],
        "a": 2,
        "explain": "Empty array [] is truthy! The falsy club: false, 0, '', null, undefined, NaN, 0n, -0."
      },
      {
        "q": "What is typeof []?",
        "opts": [
          "'array'",
          "'object'",
          "'list'",
          "'undefined'"
        ],
        "a": 1,
        "explain": "Arrays are objects — a historical quirk. Use Array.isArray(x) to detect arrays properly."
      },
      {
        "q": "What does 10 % 3 evaluate to?",
        "opts": [
          "3",
          "1",
          "3.33",
          "0"
        ],
        "a": 1,
        "explain": "% is the remainder (modulo) operator: 10 divided by 3 is 3 remainder 1."
      }
    ]
  },
  "control-flow": {
    "title": "Making Decisions",
    "icon": "🔀",
    "questions": [
      {
        "q": "What prints?",
        "code": "const score = 85;\nif (score >= 90) console.log('A');\nelse if (score >= 80) console.log('B');\nelse console.log('C');",
        "opts": [
          "A",
          "B",
          "C",
          "A and B"
        ],
        "a": 1,
        "explain": "85 >= 90 is false, 85 >= 80 is true → only 'B' runs. First matching branch wins."
      },
      {
        "q": "What happens if you forget `break` in a switch case?",
        "opts": [
          "Syntax error",
          "Execution falls through to the next case",
          "The switch stops",
          "Nothing changes"
        ],
        "a": 1,
        "explain": "Without break, execution continues into subsequent cases — a classic bug called 'fall-through'."
      },
      {
        "q": "What is the value of status?",
        "code": "const age = 15;\nconst status = age >= 18 ? 'adult' : 'minor';",
        "opts": [
          "'adult'",
          "'minor'",
          "true",
          "undefined"
        ],
        "a": 1,
        "explain": "The ternary picks the second value when the condition is false: 15 >= 18 → 'minor'."
      },
      {
        "q": "Which operator means logical AND?",
        "opts": [
          "&&",
          "||",
          "!",
          "&"
        ],
        "a": 0,
        "explain": "&& = AND (both true), || = OR (either true), ! = NOT. Single & is bitwise AND."
      }
    ]
  },
  "loops": {
    "title": "Loops & Iteration",
    "icon": "🔁",
    "questions": [
      {
        "q": "How many times does this loop run?",
        "code": "for (let i = 0; i < 5; i++) {\n  console.log(i);\n}",
        "opts": [
          "4",
          "5",
          "6",
          "Infinite"
        ],
        "a": 1,
        "explain": "i = 0,1,2,3,4 — five iterations. The condition fails when i becomes 5."
      },
      {
        "q": "What does `continue` do inside a loop?",
        "opts": [
          "Exits the loop entirely",
          "Skips to the next iteration",
          "Restarts the loop from 0",
          "Pauses the loop"
        ],
        "a": 1,
        "explain": "continue jumps to the next iteration; break exits the loop completely."
      },
      {
        "q": "What's the safest loop for iterating an array's values?",
        "code": "const arr = ['a', 'b', 'c'];",
        "opts": [
          "for (x in arr)",
          "for (const x of arr)",
          "while (arr)",
          "do...while"
        ],
        "a": 1,
        "explain": "for...of gives values directly. for...in gives index keys (as strings!) and can include unexpected keys."
      },
      {
        "q": "What causes an infinite loop?",
        "opts": [
          "Using while instead of for",
          "The condition never becoming false",
          "Nesting loops",
          "Looping arrays"
        ],
        "a": 1,
        "explain": "If nothing inside the loop moves the condition toward false (e.g. forgetting i++), it never ends."
      }
    ]
  },
  "functions": {
    "title": "Functions",
    "icon": "⚡",
    "questions": [
      {
        "q": "What does a function return if it has no return statement?",
        "opts": [
          "null",
          "0",
          "undefined",
          "An empty string"
        ],
        "a": 2,
        "explain": "Functions without an explicit return give back undefined."
      },
      {
        "q": "Which is the shortest correct arrow function for doubling a number?",
        "opts": [
          "n => n * 2",
          "(n) => { n * 2 }",
          "n -> n * 2",
          "function(n) n * 2"
        ],
        "a": 0,
        "explain": "Single param can drop parens; a single expression returns implicitly. The braces version NEEDS return."
      },
      {
        "q": "What prints?",
        "code": "const f = (a, b = 10) => a + b;\nconsole.log(f(5));",
        "opts": [
          "5",
          "10",
          "15",
          "NaN"
        ],
        "a": 2,
        "explain": "Default parameters kick in when an argument is missing: 5 + 10 = 15."
      },
      {
        "q": "Can a function be passed as an argument to another function?",
        "opts": [
          "No, only strings and numbers",
          "Yes — functions are values",
          "Only arrow functions",
          "Only in classes"
        ],
        "a": 1,
        "explain": "Functions are 'first-class values' — pass them, store them, return them. This powers map, callbacks, and more."
      },
      {
        "q": "What is a variable declared inside a function visible to?",
        "opts": [
          "The whole program",
          "Only inside that function",
          "Only inside if-statements",
          "Everywhere after the function"
        ],
        "a": 1,
        "explain": "Function scope: local variables live and die inside their function — invisible outside."
      }
    ]
  },
  "arrays": {
    "title": "Arrays & Objects",
    "icon": "🗂️",
    "questions": [
      {
        "q": "What does this print?",
        "code": "const a = [10, 20, 30];\nconsole.log(a[1]);",
        "opts": [
          "10",
          "20",
          "30",
          "undefined"
        ],
        "a": 1,
        "explain": "Arrays are zero-indexed: a[0]=10, a[1]=20, a[2]=30."
      },
      {
        "q": "Which method creates a NEW array by transforming each element?",
        "opts": [
          "forEach()",
          "map()",
          "push()",
          "reduce()"
        ],
        "a": 1,
        "explain": "map transforms each item and returns a new array. forEach just loops (returns undefined)."
      },
      {
        "q": "What does filter return?",
        "opts": [
          "Only the first match",
          "A new array with items that passed the test",
          "true or false",
          "The original array, modified"
        ],
        "a": 1,
        "explain": "filter returns a NEW array containing only elements where the callback returned true."
      },
      {
        "q": "What's the result?",
        "code": "const n = [1, 2, 3, 4];\nconst total = n.reduce((sum, x) => sum + x, 0);\nconsole.log(total);",
        "opts": [
          "4",
          "10",
          "[10]",
          "0"
        ],
        "a": 1,
        "explain": "reduce boils the array down to one value: 1+2+3+4 = 10."
      },
      {
        "q": "What does this log?",
        "code": "const user = { name: 'Ada', city: 'London' };\nconsole.log(user?.address?.zip);",
        "opts": [
          "'London'",
          "undefined",
          "TypeError",
          "null"
        ],
        "a": 1,
        "explain": "Optional chaining ?. stops safely at missing properties → undefined instead of a crash."
      },
      {
        "q": "What does spread { ...a, ...b } do?",
        "opts": [
          "Adds two numbers",
          "Merges objects — later properties win",
          "Creates an array",
          "Clones nothing"
        ],
        "a": 1,
        "explain": "Spread copies properties; when keys collide, the LAST spread object's value wins."
      }
    ]
  },
  "dom": {
    "title": "The DOM",
    "icon": "🌳",
    "questions": [
      {
        "q": "Which selects the element with id='signup'?",
        "opts": [
          "document.querySelector('#signup')",
          "document.querySelector('.signup')",
          "document.find('signup')",
          "document.getElementById('signup').all"
        ],
        "a": 0,
        "explain": "# targets an id, . targets a class — same syntax as CSS selectors."
      },
      {
        "q": "Which event fires on EVERY keystroke in an input?",
        "opts": [
          "change",
          "input",
          "keydown",
          "submit"
        ],
        "a": 1,
        "explain": "input fires as the value changes (every keystroke). change fires when the value is committed (blur/enter)."
      },
      {
        "q": "What does e.preventDefault() do in a form submit handler?",
        "opts": [
          "Validates the form",
          "Stops the browser's default page reload",
          "Clears the inputs",
          "Submits via AJAX automatically"
        ],
        "a": 1,
        "explain": "preventDefault() cancels the browser's default behavior — for forms, the full-page reload."
      },
      {
        "q": "What's event delegation?",
        "opts": [
          "Delegating code to teammates",
          "One listener on a parent handles events from its children",
          "Using multiple listeners per element",
          "A CSS technique"
        ],
        "a": 1,
        "explain": "Attach one listener to a parent; e.target reveals which child was interacted with. Scales beautifully."
      },
      {
        "q": "Why avoid innerHTML with user input?",
        "opts": [
          "It's slower than textContent",
          "It can inject scripts — an XSS security hole",
          "It removes formatting",
          "innerHTML is deprecated"
        ],
        "a": 1,
        "explain": "innerHTML parses HTML, so malicious input can execute scripts. Use textContent for untrusted data."
      }
    ]
  },
  "es6": {
    "title": "Modern ES6+",
    "icon": "✨",
    "questions": [
      {
        "q": "What does this log?",
        "code": "const { name } = { name: 'Ada', age: 36 };\nconsole.log(name);",
        "opts": [
          "'Ada'",
          "undefined",
          "an object",
          "TypeError"
        ],
        "a": 0,
        "explain": "Destructuring pulls the 'name' property out into a variable — super common in modern code."
      },
      {
        "q": "What's the difference between ?? and ||?",
        "opts": [
          "No difference",
          "?? only falls back on null/undefined; || falls back on all falsy values",
          "|| only works with strings",
          "?? is deprecated"
        ],
        "a": 1,
        "explain": "0 ?? 5 is 0 (valid!), but 0 || 5 is 5. ?? preserves real values like 0, '', false."
      },
      {
        "q": "What does this print?",
        "code": "const vol = 0;\nconsole.log(vol || 50, vol ?? 50);",
        "opts": [
          "0 0",
          "50 0",
          "0 50",
          "50 50"
        ],
        "a": 2,
        "explain": "|| sees 0 as falsy → 50. ?? knows 0 is a real value → 0."
      },
      {
        "q": "Which imports a default export?",
        "opts": [
          "import { thing } from './x.js'",
          "import thing from './x.js'",
          "require thing from './x.js'",
          "include './x.js'"
        ],
        "a": 1,
        "explain": "Default exports are imported without braces; named exports use { braces }."
      },
      {
        "q": "What does [...arr] do?",
        "opts": [
          "Sorts the array",
          "Creates a shallow copy",
          "Empties the array",
          "Converts to a string"
        ],
        "a": 1,
        "explain": "Spread copies one level of the array — a quick, safe clone (nested items are still shared)."
      }
    ]
  },
  "async": {
    "title": "Async JavaScript",
    "icon": "⏳",
    "questions": [
      {
        "q": "What is a Promise?",
        "opts": [
          "A guaranteed value",
          "An object representing a future value",
          "A callback function",
          "A data type like string"
        ],
        "a": 1,
        "explain": "A promise is a placeholder for a value you'll have later — pending → fulfilled or rejected."
      },
      {
        "q": "What's the print order?",
        "code": "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nconsole.log('C');",
        "opts": [
          "A B C",
          "A C B",
          "B A C",
          "C B A"
        ],
        "a": 1,
        "explain": "setTimeout always runs after the current code finishes — even with 0ms. Output: A, C, B."
      },
      {
        "q": "What does await do?",
        "opts": [
          "Blocks the entire page",
          "Pauses the async function until the promise settles",
          "Cancels the promise",
          "Makes code synchronous forever"
        ],
        "a": 1,
        "explain": "await suspends just that async function — the rest of the page stays responsive."
      },
      {
        "q": "fetch() rejects its promise when the server returns 404. True or false?",
        "opts": [
          "True",
          "False",
          "Only in Node",
          "Only with CORS"
        ],
        "a": 1,
        "explain": "False! fetch only rejects on network failure. A 404 still resolves — check res.ok yourself."
      },
      {
        "q": "What's the best way to await inside loops for parallel execution?",
        "opts": [
          "for...of with await",
          "forEach with await",
          "Promise.all(array.map(async ...))",
          "while loop"
        ],
        "a": 2,
        "explain": "map + Promise.all runs requests in parallel. forEach ignores awaits — a famous trap!"
      },
      {
        "q": "What does Promise.all do if ANY promise rejects?",
        "opts": [
          "Waits for the rest",
          "Rejects immediately with that error",
          "Returns partial results",
          "Never resolves"
        ],
        "a": 1,
        "explain": "Promise.all is all-or-nothing. Use Promise.allSettled if you want every outcome regardless of failures."
      }
    ]
  },
  "classes": {
    "title": "Classes & OOP",
    "icon": "🏛️",
    "questions": [
      {
        "q": "What does `this` refer to inside a class method called on an instance?",
        "opts": [
          "The class itself",
          "That instance",
          "window",
          "undefined"
        ],
        "a": 1,
        "explain": "this is the object the method was called on — the specific instance."
      },
      {
        "q": "What must you call in a subclass constructor before using `this`?",
        "opts": [
          "new.target",
          "super(...)",
          "parent()",
          "Object.create()"
        ],
        "a": 1,
        "explain": "super(...) invokes the parent constructor and must run before this is available."
      },
      {
        "q": "What does the # mark on a class field mean?",
        "opts": [
          "It's deprecated",
          "It's private — inaccessible outside the class",
          "It's a comment",
          "It's static"
        ],
        "a": 1,
        "explain": "# makes a field or method truly private. Accessing it from outside throws an error."
      },
      {
        "q": "What does `static` mean on a class method?",
        "opts": [
          "It can't change",
          "It's called on the class itself, not instances",
          "It's cached forever",
          "It's private"
        ],
        "a": 1,
        "explain": "Static methods belong to the class: MathUtils.square(4), not instance.square(4)."
      },
      {
        "q": "Why do arrow functions NOT work as regular class methods that need `this`?",
        "opts": [
          "They're slower",
          "They have no own `this` — they borrow the outer scope's",
          "They can't access fields",
          "They're not allowed in classes"
        ],
        "a": 1,
        "explain": "Arrows capture this from where they're defined — great for callbacks inside methods, wrong for the methods themselves."
      }
    ]
  },
  "advanced": {
    "title": "Advanced Patterns",
    "icon": "🧠",
    "questions": [
      {
        "q": "What is a closure?",
        "opts": [
          "A closed file",
          "A function bundled with the variables from its birth scope",
          "A way to end loops",
          "A private class"
        ],
        "a": 1,
        "explain": "Closures keep outer variables alive and private — the engine behind counters, module patterns, and hooks."
      },
      {
        "q": "What does this print?",
        "code": "function make() {\n  let n = 0;\n  return () => ++n;\n}\nconst c1 = make();\nconst c2 = make();\nc1(); c1();\nconsole.log(c2());",
        "opts": [
          "3",
          "1",
          "2",
          "0"
        ],
        "a": 1,
        "explain": "Each call to make() creates a fresh closure. c1 counted to 2, but c2 has its own n → 1."
      },
      {
        "q": "Why does `let` fix the classic loop/setTimeout bug that `var` has?",
        "opts": [
          "let is newer",
          "let creates a new binding per iteration; var shares one",
          "let is faster",
          "var doesn't work in loops"
        ],
        "a": 1,
        "explain": "With var all callbacks share one variable; let gives each iteration its own copy."
      },
      {
        "q": "What is a higher-order function?",
        "opts": [
          "A function with many lines",
          "A function that takes or returns functions",
          "Any arrow function",
          "A class method"
        ],
        "a": 1,
        "explain": "map, filter, addEventListener — all higher-order. They accept or produce functions."
      },
      {
        "q": "What's the problem with an empty catch block?",
        "opts": [
          "Syntax error",
          "Errors get silently swallowed — bugs become invisible",
          "It's too slow",
          "Nothing"
        ],
        "a": 1,
        "explain": "Always log, rethrow, or handle. Silent catches hide failures until they're catastrophic."
      }
    ]
  },
  "projects": {
    "title": "Hero Projects",
    "icon": "🏆",
    "questions": [
      {
        "q": "What's the 'single source of truth' pattern in app design?",
        "opts": [
          "One global variable",
          "State kept in data, UI re-rendered from it",
          "Storing everything in the DOM",
          "One CSS file"
        ],
        "a": 1,
        "explain": "Keep data in state; the DOM is just a view. This is the mental model of React, Vue, and our todo app."
      },
      {
        "q": "Why use event delegation in a todo app?",
        "opts": [
          "It looks professional",
          "One parent listener handles current AND future items",
          "It's required by browsers",
          "To use less memory in CSS"
        ],
        "a": 1,
        "explain": "Items come and go — a listener on the parent list keeps working no matter what children exist."
      },
      {
        "q": "What does localStorage.setItem('k', JSON.stringify(x)) accomplish?",
        "opts": [
          "Sends data to a server",
          "Saves data in the browser, surviving reloads",
          "Encrypts the data",
          "Caches network requests"
        ],
        "a": 1,
        "explain": "localStorage persists strings in the browser — stringify objects in, parse them out. No server needed."
      },
      {
        "q": "You finished this course! What's the best next step?",
        "opts": [
          "Re-watch everything passively",
          "Build your own projects and solve small challenges",
          "Learn another language immediately",
          "Memorize the spec"
        ],
        "a": 1,
        "explain": "Building cements knowledge. Rebuild these projects from memory, then create something only you would make. 🚀"
      }
    ]
  }
};
