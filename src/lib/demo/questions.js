// 36 of the 219 practice questions in Mastery. Each wrong option stands for one misunderstanding.
export default {
"topics": [
{
"id": "toolkit",
"name": "Counting things"
},
{
"id": "py-decide",
"name": "Loops"
},
{
"id": "py-values",
"name": "Values"
},
{
"id": "py-sets",
"name": "Sets"
},
{
"id": "py-functions",
"name": "Functions"
}
],
"questions": [
{
"id": "v-counter-1",
"kind": "v-counter",
"topic": "toolkit",
"level": 1,
"habit": "keys",
"code": "c = Counter([4, 4, 4, 9])\nprint(c[4], c[7])",
"options": [
"3 0",
"2 0",
"An error"
],
"answer": 0,
"beliefs": [
"",
"That is the number of different keys, not how often this one appears.",
"A Counter gives 0 for a missing key. Only a plain dict raises an error."
],
"why": "`c[4]` is how often it appears, and a missing key counts as 0."
},
{
"id": "v-counter-2",
"kind": "v-counter",
"topic": "toolkit",
"level": 1,
"habit": "keys",
"code": "c = Counter('bananas')\nprint(c['a'], c['z'])",
"options": [
"3 0",
"An error",
"4 0"
],
"answer": 0,
"beliefs": [
"",
"A Counter gives 0 for a missing key. Only a plain dict raises an error.",
"That is the number of different keys, not how often this one appears."
],
"why": "`c['a']` is how often it appears, and a missing key counts as 0."
},
{
"id": "v-counter-3",
"kind": "v-counter",
"topic": "toolkit",
"level": 1,
"habit": "keys",
"code": "c = Counter([1, 6, 6, 8])\nprint(c[6], c[2])",
"options": [
"An error",
"3 0",
"2 0"
],
"answer": 2,
"beliefs": [
"A Counter gives 0 for a missing key. Only a plain dict raises an error.",
"That is the number of different keys, not how often this one appears.",
""
],
"why": "`c[6]` is how often it appears, and a missing key counts as 0."
},
{
"id": "v-counter-len-1",
"kind": "v-counter-len",
"topic": "toolkit",
"level": 2,
"habit": "count",
"code": "c = Counter([2, 2, 5])\nc[5] += 1\nprint(len(c), sum(c.values()))",
"options": [
"3 4",
"2 4",
"4 2"
],
"answer": 1,
"beliefs": [
"That key was there already, so no new key is added.",
"",
"The two are swapped: `len` counts keys, the sum counts items."
],
"why": "`len(c)` counts different keys, 2. The values add up to all items, 4."
},
{
"id": "v-counter-len-2",
"kind": "v-counter-len",
"topic": "toolkit",
"level": 2,
"habit": "count",
"code": "c = Counter('noon')\nc['n'] += 1\nprint(len(c), sum(c.values()))",
"options": [
"5 2",
"2 5",
"3 5"
],
"answer": 1,
"beliefs": [
"The two are swapped: `len` counts keys, the sum counts items.",
"",
"That key was there already, so no new key is added."
],
"why": "`len(c)` counts different keys, 2. The values add up to all items, 5."
},
{
"id": "v-counter-len-3",
"kind": "v-counter-len",
"topic": "toolkit",
"level": 2,
"habit": "count",
"code": "c = Counter([7, 7, 7, 1])\nc[1] += 1\nprint(len(c), sum(c.values()))",
"options": [
"3 5",
"5 2",
"2 5"
],
"answer": 2,
"beliefs": [
"That key was there already, so no new key is added.",
"The two are swapped: `len` counts keys, the sum counts items.",
""
],
"why": "`len(c)` counts different keys, 2. The values add up to all items, 5."
},
{
"id": "v-counter-top-1",
"kind": "v-counter-top",
"topic": "toolkit",
"level": 3,
"habit": "types",
"code": "c = Counter('cocoac')\nprint(c.most_common(1)[0])",
"options": [
"c",
"('c', 3)",
"3"
],
"answer": 1,
"beliefs": [
"`most_common` gives pairs, so `[0]` is the whole pair, not only the item.",
"",
"`most_common` gives pairs. The count is the second part of the pair."
],
"why": "`most_common(1)` is a list with one pair, (item, count). `[0]` takes that pair."
},
{
"id": "v-counter-top-2",
"kind": "v-counter-top",
"topic": "toolkit",
"level": 3,
"habit": "types",
"code": "c = Counter([3, 8, 8, 8, 3])\nprint(c.most_common(1)[0])",
"options": [
"(8, 3)",
"8",
"3"
],
"answer": 0,
"beliefs": [
"",
"`most_common` gives pairs, so `[0]` is the whole pair, not only the item.",
"`most_common` gives pairs. The count is the second part of the pair."
],
"why": "`most_common(1)` is a list with one pair, (item, count). `[0]` takes that pair."
},
{
"id": "v-counter-top-3",
"kind": "v-counter-top",
"topic": "toolkit",
"level": 3,
"habit": "types",
"code": "c = Counter('pepper')\nprint(c.most_common(1)[0])",
"options": [
"('p', 3)",
"3",
"p"
],
"answer": 0,
"beliefs": [
"",
"`most_common` gives pairs. The count is the second part of the pair.",
"`most_common` gives pairs, so `[0]` is the whole pair, not only the item."
],
"why": "`most_common(1)` is a list with one pair, (item, count). `[0]` takes that pair."
},
{
"id": "v-while-1",
"kind": "v-while",
"topic": "py-decide",
"level": 1,
"habit": "flow",
"code": "n = 1\nk = 0\nwhile n < 10:\n    n += 4\n    k += 1\nprint(n, k)",
"options": [
"9 2",
"13 4",
"13 3"
],
"answer": 2,
"beliefs": [
"The check happens before each round, so the last round may pass the limit.",
"The last check is false, so no round follows it.",
""
],
"why": "It stops at the first check where n is not below 10: n is 13 after 3 rounds."
},
{
"id": "v-while-2",
"kind": "v-while",
"topic": "py-decide",
"level": 1,
"habit": "flow",
"code": "n = 0\nk = 0\nwhile n < 7:\n    n += 3\n    k += 1\nprint(n, k)",
"options": [
"6 2",
"9 3",
"9 4"
],
"answer": 1,
"beliefs": [
"The check happens before each round, so the last round may pass the limit.",
"",
"The last check is false, so no round follows it."
],
"why": "It stops at the first check where n is not below 7: n is 9 after 3 rounds."
},
{
"id": "v-while-3",
"kind": "v-while",
"topic": "py-decide",
"level": 1,
"habit": "flow",
"code": "n = 5\nk = 0\nwhile n < 20:\n    n += 5\n    k += 1\nprint(n, k)",
"options": [
"15 2",
"20 3",
"20 4"
],
"answer": 1,
"beliefs": [
"The check happens before each round, so the last round may pass the limit.",
"",
"The last check is false, so no round follows it."
],
"why": "It stops at the first check where n is not below 20: n is 20 after 3 rounds."
},
{
"id": "v-while-half-1",
"kind": "v-while-half",
"topic": "py-decide",
"level": 3,
"habit": "flow",
"code": "n = 20\nk = 0\nwhile n > 1:\n    n //= 2\n    k += 1\nprint(k)",
"options": [
"4",
"5",
"10"
],
"answer": 0,
"beliefs": [
"",
"When n is 1 the loop stops, so there is no round for it.",
"n is halved each round, not made smaller by 2."
],
"why": "Halving until 1 takes 4 rounds. That is why halving is fast: O(log n)."
},
{
"id": "v-while-half-2",
"kind": "v-while-half",
"topic": "py-decide",
"level": 3,
"habit": "flow",
"code": "n = 30\nk = 0\nwhile n > 1:\n    n //= 2\n    k += 1\nprint(k)",
"options": [
"4",
"5",
"15"
],
"answer": 0,
"beliefs": [
"",
"When n is 1 the loop stops, so there is no round for it.",
"n is halved each round, not made smaller by 2."
],
"why": "Halving until 1 takes 4 rounds. That is why halving is fast: O(log n)."
},
{
"id": "v-while-half-3",
"kind": "v-while-half",
"topic": "py-decide",
"level": 3,
"habit": "flow",
"code": "n = 100\nk = 0\nwhile n > 1:\n    n //= 2\n    k += 1\nprint(k)",
"options": [
"6",
"50",
"7"
],
"answer": 0,
"beliefs": [
"",
"n is halved each round, not made smaller by 2.",
"When n is 1 the loop stops, so there is no round for it."
],
"why": "Halving until 1 takes 6 rounds. That is why halving is fast: O(log n)."
},
{
"id": "v-alias-1",
"kind": "v-alias",
"topic": "py-values",
"level": 2,
"habit": "place",
"code": "a = [1, 2]\nb = a\nc = a[:]\nb.append(3)\nprint(len(a), len(c))",
"options": [
"3 3",
"2 2",
"3 2"
],
"answer": 2,
"beliefs": [
"`a[:]` made a real copy, so `c` stays as it was.",
"`b` is the same list as `a`, so `a` grows too.",
""
],
"why": "`b = a` is a second name for one list. `a[:]` is a new list."
},
{
"id": "v-alias-2",
"kind": "v-alias",
"topic": "py-values",
"level": 2,
"habit": "place",
"code": "a = [5]\nb = a\nc = a[:]\nb.append(6)\nprint(len(a), len(c))",
"options": [
"2 1",
"2 2",
"1 1"
],
"answer": 0,
"beliefs": [
"",
"`a[:]` made a real copy, so `c` stays as it was.",
"`b` is the same list as `a`, so `a` grows too."
],
"why": "`b = a` is a second name for one list. `a[:]` is a new list."
},
{
"id": "v-alias-3",
"kind": "v-alias",
"topic": "py-values",
"level": 2,
"habit": "place",
"code": "a = [4, 4, 4]\nb = a\nc = a[:]\nb.append(1)\nprint(len(a), len(c))",
"options": [
"4 4",
"4 3",
"3 3"
],
"answer": 1,
"beliefs": [
"`a[:]` made a real copy, so `c` stays as it was.",
"",
"`b` is the same list as `a`, so `a` grows too."
],
"why": "`b = a` is a second name for one list. `a[:]` is a new list."
},
{
"id": "v-divmod-1",
"kind": "v-divmod",
"topic": "py-values",
"level": 1,
"habit": "count",
"code": "print(17 // 5, 17 % 5)",
"options": [
"3.4 2",
"3 2",
"2 3"
],
"answer": 1,
"beliefs": [
"`//` drops everything after the point.",
"",
"The two are swapped: `//` is how many times it fits, `%` is what is left."
],
"why": "5 fits 3 times into 17, and 2 is left."
},
{
"id": "v-divmod-2",
"kind": "v-divmod",
"topic": "py-values",
"level": 1,
"habit": "count",
"code": "print(23 // 4, 23 % 4)",
"options": [
"5.8 3",
"3 5",
"5 3"
],
"answer": 2,
"beliefs": [
"`//` drops everything after the point.",
"The two are swapped: `//` is how many times it fits, `%` is what is left.",
""
],
"why": "4 fits 5 times into 23, and 3 is left."
},
{
"id": "v-divmod-3",
"kind": "v-divmod",
"topic": "py-values",
"level": 1,
"habit": "count",
"code": "print(9 // 10, 9 % 10)",
"options": [
"9 0",
"0 9",
"0.9 9"
],
"answer": 1,
"beliefs": [
"The two are swapped: `//` is how many times it fits, `%` is what is left.",
"",
"`//` drops everything after the point."
],
"why": "10 fits 0 times into 9, and 9 is left."
},
{
"id": "v-digit-1",
"kind": "v-digit",
"topic": "py-values",
"level": 3,
"habit": "ends",
"code": "n = 482\nprint(n % 10, n // 10 % 10)",
"options": [
"4 8",
"2 48",
"2 8"
],
"answer": 2,
"beliefs": [
"`% 10` gives the last digit, not the first.",
"The second `% 10` keeps only one digit.",
""
],
"why": "`% 10` is the last digit. `// 10` drops it, and `% 10` gives the next."
},
{
"id": "v-digit-2",
"kind": "v-digit",
"topic": "py-values",
"level": 3,
"habit": "ends",
"code": "n = 9053\nprint(n % 10, n // 10 % 10)",
"options": [
"3 905",
"9 0",
"3 5"
],
"answer": 2,
"beliefs": [
"The second `% 10` keeps only one digit.",
"`% 10` gives the last digit, not the first.",
""
],
"why": "`% 10` is the last digit. `// 10` drops it, and `% 10` gives the next."
},
{
"id": "v-digit-3",
"kind": "v-digit",
"topic": "py-values",
"level": 3,
"habit": "ends",
"code": "n = 716\nprint(n % 10, n // 10 % 10)",
"options": [
"6 1",
"7 1",
"6 71"
],
"answer": 0,
"beliefs": [
"",
"`% 10` gives the last digit, not the first.",
"The second `% 10` keeps only one digit."
],
"why": "`% 10` is the last digit. `// 10` drops it, and `% 10` gives the next."
},
{
"id": "v-set-1",
"kind": "v-set",
"topic": "py-sets",
"level": 1,
"habit": "count",
"code": "s = set([1, 1, 2])\ns.add(2)\nprint(len(s))",
"options": [
"3",
"4",
"2"
],
"answer": 2,
"beliefs": [
"That value is in the set already.",
"A set keeps each value once.",
""
],
"why": "Each value is kept once, and adding one that is there changes nothing."
},
{
"id": "v-set-2",
"kind": "v-set",
"topic": "py-sets",
"level": 1,
"habit": "count",
"code": "s = set('hello')\ns.add('l')\nprint(len(s))",
"options": [
"4",
"5",
"6"
],
"answer": 0,
"beliefs": [
"",
"That value is in the set already.",
"A set keeps each value once."
],
"why": "Each value is kept once, and adding one that is there changes nothing."
},
{
"id": "v-set-3",
"kind": "v-set",
"topic": "py-sets",
"level": 1,
"habit": "count",
"code": "s = set([3, 4, 3, 5])\ns.add(5)\nprint(len(s))",
"options": [
"5",
"3",
"4"
],
"answer": 1,
"beliefs": [
"A set keeps each value once.",
"",
"That value is in the set already."
],
"why": "Each value is kept once, and adding one that is there changes nothing."
},
{
"id": "v-set-ops-1",
"kind": "v-set-ops",
"topic": "py-sets",
"level": 3,
"habit": "count",
"code": "a = set([1, 2, 3, 4])\nb = set([3, 4, 5])\nprint(len(a & b), len(a - b))",
"options": [
"2 1",
"5 2",
"2 2"
],
"answer": 2,
"beliefs": [
"`a - b` is what is in a and not in b.",
"`&` keeps only what is in both. `|` is everything.",
""
],
"why": "`&` is what both have, `a - b` is what only a has."
},
{
"id": "v-set-ops-2",
"kind": "v-set-ops",
"topic": "py-sets",
"level": 3,
"habit": "count",
"code": "a = set('cart')\nb = set('art')\nprint(len(a & b), len(a - b))",
"options": [
"3 0",
"3 1",
"4 1"
],
"answer": 1,
"beliefs": [
"`a - b` is what is in a and not in b.",
"",
"`&` keeps only what is in both. `|` is everything."
],
"why": "`&` is what both have, `a - b` is what only a has."
},
{
"id": "v-set-ops-3",
"kind": "v-set-ops",
"topic": "py-sets",
"level": 3,
"habit": "count",
"code": "a = set([7, 8])\nb = set([8, 9, 7, 1])\nprint(len(a & b), len(a - b))",
"options": [
"2 0",
"2 2",
"4 0"
],
"answer": 0,
"beliefs": [
"",
"`a - b` is what is in a and not in b.",
"`&` keeps only what is in both. `|` is everything."
],
"why": "`&` is what both have, `a - b` is what only a has."
},
{
"id": "v-return-1",
"kind": "v-return",
"topic": "py-functions",
"level": 1,
"habit": "flow",
"code": "def f(a):\n    for x in a:\n        if x > 5:\n            return x\n    return 0\nprint(f([2, 7, 9]))",
"options": [
"9",
"7",
"0"
],
"answer": 1,
"beliefs": [
"`return` ends the function at the first match.",
"",
"The last line runs only when nothing matched."
],
"why": "The first item above 5 is handed back at once, and the function ends."
},
{
"id": "v-return-2",
"kind": "v-return",
"topic": "py-functions",
"level": 1,
"habit": "flow",
"code": "def f(a):\n    for x in a:\n        if x > 10:\n            return x\n    return 0\nprint(f([1, 12, 30]))",
"options": [
"30",
"12",
"0"
],
"answer": 1,
"beliefs": [
"`return` ends the function at the first match.",
"",
"The last line runs only when nothing matched."
],
"why": "The first item above 10 is handed back at once, and the function ends."
},
{
"id": "v-return-3",
"kind": "v-return",
"topic": "py-functions",
"level": 1,
"habit": "flow",
"code": "def f(a):\n    for x in a:\n        if x > 5:\n            return x\n    return 0\nprint(f([4, 6, 8]))",
"options": [
"0",
"8",
"6"
],
"answer": 2,
"beliefs": [
"The last line runs only when nothing matched.",
"`return` ends the function at the first match.",
""
],
"why": "The first item above 5 is handed back at once, and the function ends."
},
{
"id": "v-return-early-1",
"kind": "v-return-early",
"topic": "py-functions",
"level": 3,
"habit": "flow",
"code": "def f(a):\n    for x in a:\n        if x % 2 == 0:\n            return True\n        else:\n            return False\nprint(f([3, 4, 6]))",
"options": [
"None",
"False",
"True"
],
"answer": 1,
"beliefs": [
"One of the two returns always runs on the first item.",
"",
"`else: return` ends the function on the first item. The even number is never seen."
],
"why": "Both branches return, so only the first item is looked at. A classic bug: `return False` belongs after the loop."
},
{
"id": "v-return-early-2",
"kind": "v-return-early",
"topic": "py-functions",
"level": 3,
"habit": "flow",
"code": "def f(a):\n    for x in a:\n        if x % 2 == 0:\n            return True\n        else:\n            return False\nprint(f([1, 2]))",
"options": [
"False",
"None",
"True"
],
"answer": 0,
"beliefs": [
"",
"One of the two returns always runs on the first item.",
"`else: return` ends the function on the first item. The even number is never seen."
],
"why": "Both branches return, so only the first item is looked at. A classic bug: `return False` belongs after the loop."
},
{
"id": "v-return-early-3",
"kind": "v-return-early",
"topic": "py-functions",
"level": 3,
"habit": "flow",
"code": "def f(a):\n    for x in a:\n        if x % 2 == 0:\n            return True\n        else:\n            return False\nprint(f([5, 8, 10]))",
"options": [
"False",
"True",
"None"
],
"answer": 0,
"beliefs": [
"",
"`else: return` ends the function on the first item. The even number is never seen.",
"One of the two returns always runs on the first item."
],
"why": "Both branches return, so only the first item is looked at. A classic bug: `return False` belongs after the loop."
}
]
};
