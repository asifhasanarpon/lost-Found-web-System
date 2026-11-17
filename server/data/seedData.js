const crypto = require('crypto');

function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

const userSalt = "a1b2c3d4e5f67890123456789abcdef0";

const initialUsers = [
  {
    id: "USR-1001",
    name: "Tanvir Ahmed",
    email: "user@campus.edu",
    phone: "+8801964581171",
    role: "user",
    salt: userSalt,
    passwordHash: hashPassword("password123", userSalt),
    createdAt: "2026-11-01T10:00:00Z"
  }
];

const initialItems = [
  {
    id: "LF-1001",
    type: "lost",
    title: "Black Leather Bifold Wallet",
    category: "Wallets & Bags",
    location: "Central Library, 2nd Floor Reading Room",
    date: "2026-11-15",
    description: "Contains Student ID card, Driver's License, bank debit card, and cash. Has a subtle embossed minimalist logo on the front corner.",
    reward: "$50",
    status: "open",
    verified: true,
    urgent: true,
    reporterName: "Alex Morgan",
    reporterEmail: "alex.morgan@campus.edu",
    reporterPhone: "+8801712345678",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-15T09:30:00Z",
    claims: []
  },
  {
    id: "LF-1002",
    type: "found",
    title: "Apple AirPods Pro (2nd Gen) in Navy Case",
    category: "Electronics",
    location: "Student Union Cafeteria, Table #4",
    date: "2026-11-16",
    description: "Found on the table after lunch rush. Protected by a navy blue silicone case with a small metal clip. Serial number verification required to claim.",
    reward: "",
    status: "open",
    verified: true,
    urgent: false,
    reporterName: "Sarah Jenkins",
    reporterEmail: "sarah.j@campus.edu",
    reporterPhone: "+8801819876543",
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-16T14:15:00Z",
    claims: []
  },
  {
    id: "LF-1003",
    type: "lost",
    title: "Casio fx-991EX Scientific Calculator",
    category: "Electronics",
    location: "Science Building, Lecture Hall 304",
    date: "2026-11-14",
    description: "ClassWiz black & white engineering calculator. Has a small handwritten initials label on the back sliding cover.",
    reward: "$20",
    status: "open",
    verified: true,
    urgent: false,
    reporterName: "Michael Chen",
    reporterEmail: "m.chen@campus.edu",
    reporterPhone: "+8801623456789",
    image: "https://images.unsplash.com/photo-1516201580490-33550d32de5c?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-14T16:40:00Z",
    claims: []
  },
  {
    id: "LF-1004",
    type: "found",
    title: "Keychain with 3 Keys & Alarm Remote",
    category: "Keys",
    location: "North Parking Garage, Level 2",
    date: "2026-11-13",
    description: "Found hanging on a bike rack lock near the entrance. Includes a motorcycle key and red metallic tag #42. Currently deposited at Security Office.",
    reward: "",
    status: "resolved",
    verified: true,
    urgent: false,
    reporterName: "David Miller",
    reporterEmail: "david.m@campus.edu",
    reporterPhone: "+8801934567890",
    image: "https://images.unsplash.com/photo-1710006548781-eff5670376fa?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-13T11:20:00Z",
    claims: [
      {
        id: "CLM-101",
        claimantName: "Robert Vance",
        claimantPhone: "+8801755123456",
        proofMessage: "Yamaha key with red metallic tag #42 and small scratch on the back of the remote.",
        status: "approved",
        date: "2026-11-14"
      }
    ]
  },
  {
    id: "LF-1005",
    type: "lost",
    title: "Blue Passport Holder & Student ID Card",
    category: "ID & Documents",
    location: "Campus Auditorium Hallway",
    date: "2026-11-16",
    description: "Lost during the tech orientation seminar. Contains my campus ID card, transit pass, and two passport photos.",
    reward: "$30",
    status: "open",
    verified: true,
    urgent: true,
    reporterName: "Emily Watson",
    reporterEmail: "emily.w@campus.edu",
    reporterPhone: "+8801534567891",
    image: "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-16T17:05:00Z",
    claims: []
  },
  {
    id: "LF-1006",
    type: "found",
    title: "Fossil Men's Stainless Chronograph Watch",
    category: "Accessories",
    location: "Sports Complex & Gymnasium Bench",
    date: "2026-11-15",
    description: "Found a silver stainless steel chronograph watch near the water cooler after evening basketball practice.",
    reward: "",
    status: "open",
    verified: true,
    urgent: false,
    reporterName: "James Wilson",
    reporterEmail: "j.wilson@campus.edu",
    reporterPhone: "+8801798765432",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-15T18:50:00Z",
    claims: []
  },
  {
    id: "LF-1007",
    type: "lost",
    title: "Sony WH-1000XM4 Wireless Headphones",
    category: "Electronics",
    location: "Graduate Study Lounge, 4th Floor",
    date: "2026-11-16",
    description: "Matte black over-ear headphones inside a gray zipper travel case. Left on one of the standing study pods.",
    reward: "$40",
    status: "open",
    verified: true,
    urgent: true,
    reporterName: "Daniel Lee",
    reporterEmail: "daniel.l@campus.edu",
    reporterPhone: "+8801964581171",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-16T18:00:00Z",
    claims: []
  },
  {
    id: "LF-1008",
    type: "found",
    title: "Hydro Flask 32oz Insulated Water Bottle",
    category: "Accessories",
    location: "Art & Design Center, Room 102",
    date: "2026-11-17",
    description: "Cobalt blue powder-coated water bottle with various outdoor national park stickers on the side.",
    reward: "",
    status: "open",
    verified: true,
    urgent: false,
    reporterName: "Chloe Bennett",
    reporterEmail: "chloe.b@campus.edu",
    reporterPhone: "+8801845678901",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-11-17T08:15:00Z",
    claims: []
  }
];

module.exports = { initialItems, initialUsers };
