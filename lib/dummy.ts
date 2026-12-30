/** Browser e nije dummy record banay; kono API lage na */

const FIRST = ["Arif", "Nusrat", "Tanvir", "Sadia", "Rakib", "Mim", "Fahim", "Tania", "Imran", "Jannat", "John", "Maria", "David", "Sara", "Ali", "Priya"];
const LAST = ["Rahman", "Hossain", "Akter", "Islam", "Ahmed", "Chowdhury", "Karim", "Khan", "Smith", "Garcia", "Brown", "Das"];
const CITIES = ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal", "Rangpur", "Mymensingh"];

const int = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T,>(list: T[] | string) => list[int(0, list.length - 1)];
const chars = (set: string, count: number) => Array.from({ length: count }, () => pick(set)).join("");
const pad = (n: number) => String(n).padStart(2, "0");
const date = (fromYear: number, toYear: number) => `${int(fromYear, toYear)}-${pad(int(1, 12))}-${pad(int(1, 28))}`;

type Person = { first: string; last: string; index: number };

export const DUMMY_FIELDS = {
  id: { label: "ID", make: (p: Person) => String(p.index + 1) },
  name: { label: "Full Name", make: (p: Person) => `${p.first} ${p.last}` },
  // example.com kokhono real mailbox e jay na
  email: { label: "Email", make: (p: Person) => `${p.first}.${p.last}${p.index + 1}@example.com`.toLowerCase() },
  username: { label: "Username", make: (p: Person) => `${p.first}_${p.index + 1}`.toLowerCase() },
  password: {
    label: "Password",
    make: () => chars("ABCDEFGHJKLMNPQRSTUVWXYZ", 2) + chars("abcdefghijkmnpqrstuvwxyz", 5) + chars("23456789", 2) + chars("!#$%&*?", 1),
  },
  phone: { label: "Phone (BD)", make: () => `01${int(3, 9)}${chars("0123456789", 8)}` },
  address: { label: "Address", make: () => `House ${int(1, 99)}, Road ${int(1, 30)}, Block ${pick("ABCDEFG")}` },
  city: { label: "City", make: () => pick(CITIES) },
  birthDate: { label: "Date of Birth", make: () => date(1960, 2006) },
  date: { label: "Date", make: () => date(2025, 2027) },
  age: { label: "Age", make: () => String(int(18, 65)) },
  amount: { label: "Amount", make: () => (int(100, 5000000) / 100).toFixed(2) },
  boolean: { label: "Active", make: () => pick(["true", "false"]) },
  uuid: { label: "UUID", make: () => crypto.randomUUID() },
};

export type DummyField = keyof typeof DUMMY_FIELDS;

export function makeRecords(fields: DummyField[], count: number): string[][] {
  return Array.from({ length: count }, (_, index) => {
    const person = { first: pick(FIRST), last: pick(LAST), index };
    return fields.map((field) => DUMMY_FIELDS[field].make(person));
  });
}
