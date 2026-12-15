// Example data for the admin "Data tools" page. Loaded only when an admin
// opens that page (dynamic import), so it is not part of the public bundle.
// Phones and IDs are placeholders.

export type DemoOwner = {
  full_name: string; phone: string; national_id: string; city: string; district: string;
  address: string; occupation: string; gender: string; date: string; reason: string;
};
export type DemoVehicle = {
  plate: string; chassis: string; engine: string; make: string; model: string; year: number; color: string;
  type: string; fuel: string; trans: string; expiry: string; owners: DemoOwner[]; stolen: boolean; wanted: boolean;
};
export type ExamplePerson = Omit<DemoOwner, "date" | "reason">;

export const DEMO_VEHICLES: DemoVehicle[] = [
  {
    "plate": "UW968",
    "chassis": "JT2016UW968000X",
    "engine": "ENUW96800",
    "make": "Toyota",
    "model": "Land Cruiser",
    "year": 2016,
    "color": "White",
    "type": "SUV",
    "fuel": "Diesel",
    "trans": "Automatic",
    "expiry": "2026-12-28",
    "owners": [
      {
        "full_name": "Abdirahman Mohamed Farah",
        "phone": "0900000101",
        "national_id": "PL-ID-00101",
        "city": "Garowe",
        "district": "Hodan",
        "address": "Hodan, Garowe",
        "occupation": "Businessman",
        "gender": "Male",
        "date": "2019-03-14",
        "reason": "Initial registration"
      },
      {
        "full_name": "Fadumo Ali Hassan",
        "phone": "0900000102",
        "national_id": "PL-ID-00102",
        "city": "Bosaso",
        "district": "Shabelle",
        "address": "Shabelle, Bosaso",
        "occupation": "Trader",
        "gender": "Female",
        "date": "2021-08-02",
        "reason": "Ownership sale"
      },
      {
        "full_name": "Mohamed Abdi Warsame",
        "phone": "0900000103",
        "national_id": "PL-ID-00103",
        "city": "Garowe",
        "district": "Wadajir",
        "address": "Wadajir, Garowe",
        "occupation": "Engineer",
        "gender": "Male",
        "date": "2024-05-20",
        "reason": "Ownership sale"
      }
    ],
    "stolen": false,
    "wanted": false
  },
  {
    "plate": "GW215",
    "chassis": "JT2018GW215001X",
    "engine": "ENGW21501",
    "make": "Toyota",
    "model": "Hilux",
    "year": 2018,
    "color": "Silver",
    "type": "Pickup",
    "fuel": "Diesel",
    "trans": "Manual",
    "expiry": "2027-06-30",
    "owners": [
      {
        "full_name": "Ahmed Said Mohamud",
        "phone": "0900000104",
        "national_id": "PL-ID-00104",
        "city": "Garowe",
        "district": "Israac",
        "address": "Israac, Garowe",
        "occupation": "Contractor",
        "gender": "Male",
        "date": "2020-01-10",
        "reason": "Initial registration"
      },
      {
        "full_name": "Hodan Yusuf Jama",
        "phone": "0900000105",
        "national_id": "PL-ID-00105",
        "city": "Garowe",
        "district": "Hodan",
        "address": "Hodan, Garowe",
        "occupation": "Teacher",
        "gender": "Female",
        "date": "2023-11-04",
        "reason": "Ownership sale"
      }
    ],
    "stolen": false,
    "wanted": false
  },
  {
    "plate": "BS730",
    "chassis": "JT2014BS730002X",
    "engine": "ENBS73002",
    "make": "Isuzu",
    "model": "Forward",
    "year": 2014,
    "color": "Blue",
    "type": "Truck",
    "fuel": "Diesel",
    "trans": "Manual",
    "expiry": "2027-03-15",
    "owners": [
      {
        "full_name": "Bashir Jama Elmi",
        "phone": "0900000106",
        "national_id": "PL-ID-00106",
        "city": "Bosaso",
        "district": "Raf Raf",
        "address": "Raf Raf, Bosaso",
        "occupation": "Transport operator",
        "gender": "Male",
        "date": "2018-06-22",
        "reason": "Initial registration"
      },
      {
        "full_name": "Sahra Abdullahi Omar",
        "phone": "0900000107",
        "national_id": "PL-ID-00107",
        "city": "Bosaso",
        "district": "Bulo Elay",
        "address": "Bulo Elay, Bosaso",
        "occupation": "Logistics",
        "gender": "Female",
        "date": "2020-09-30",
        "reason": "Ownership sale"
      },
      {
        "full_name": "Abdiqani Ismail Nur",
        "phone": "0900000108",
        "national_id": "PL-ID-00108",
        "city": "Qardho",
        "district": "Central",
        "address": "Central, Qardho",
        "occupation": "Transport operator",
        "gender": "Male",
        "date": "2022-12-12",
        "reason": "Ownership sale"
      },
      {
        "full_name": "Liban Ahmed Hirsi",
        "phone": "0900000109",
        "national_id": "PL-ID-00109",
        "city": "Bosaso",
        "district": "Shabelle",
        "address": "Shabelle, Bosaso",
        "occupation": "Fisheries",
        "gender": "Male",
        "date": "2025-04-18",
        "reason": "Ownership sale"
      }
    ],
    "stolen": false,
    "wanted": false
  },
  {
    "plate": "GK482",
    "chassis": "JT2012GK482003X",
    "engine": "ENGK48203",
    "make": "Toyota",
    "model": "Noah",
    "year": 2012,
    "color": "Grey",
    "type": "Van",
    "fuel": "Petrol",
    "trans": "Automatic",
    "expiry": "2026-12-01",
    "owners": [
      {
        "full_name": "Khadra Hussein Ali",
        "phone": "0900000110",
        "national_id": "PL-ID-00110",
        "city": "Galkayo",
        "district": "Garsoor",
        "address": "Garsoor, Galkayo",
        "occupation": "Nurse",
        "gender": "Female",
        "date": "2019-10-05",
        "reason": "Initial registration"
      },
      {
        "full_name": "Yusuf Osman Abdille",
        "phone": "0900000111",
        "national_id": "PL-ID-00111",
        "city": "Galkayo",
        "district": "Israac",
        "address": "Israac, Galkayo",
        "occupation": "Taxi driver",
        "gender": "Male",
        "date": "2022-02-14",
        "reason": "Ownership sale"
      }
    ],
    "stolen": true,
    "wanted": false
  },
  {
    "plate": "QR119",
    "chassis": "JT2015QR119004X",
    "engine": "ENQR11904",
    "make": "Nissan",
    "model": "Patrol",
    "year": 2015,
    "color": "Black",
    "type": "SUV",
    "fuel": "Petrol",
    "trans": "Automatic",
    "expiry": "2027-09-09",
    "owners": [
      {
        "full_name": "Asha Mohamed Ahmed",
        "phone": "0900000112",
        "national_id": "PL-ID-00112",
        "city": "Qardho",
        "district": "Central",
        "address": "Central, Qardho",
        "occupation": "Pharmacist",
        "gender": "Female",
        "date": "2021-04-01",
        "reason": "Initial registration"
      }
    ],
    "stolen": false,
    "wanted": false
  },
  {
    "plate": "BT356",
    "chassis": "JT2010BT356005X",
    "engine": "ENBT35605",
    "make": "Toyota",
    "model": "Corolla",
    "year": 2010,
    "color": "White",
    "type": "Sedan",
    "fuel": "Petrol",
    "trans": "Automatic",
    "expiry": "2027-01-10",
    "owners": [
      {
        "full_name": "Ifrah Abdikarim Salad",
        "phone": "0900000113",
        "national_id": "PL-ID-00113",
        "city": "Burtinle",
        "district": "Central",
        "address": "Central, Burtinle",
        "occupation": "Student",
        "gender": "Female",
        "date": "2018-02-08",
        "reason": "Initial registration"
      },
      {
        "full_name": "Omar Ali Shire",
        "phone": "0900000114",
        "national_id": "PL-ID-00114",
        "city": "Garowe",
        "district": "Wadajir",
        "address": "Wadajir, Garowe",
        "occupation": "Civil servant",
        "gender": "Male",
        "date": "2019-07-19",
        "reason": "Ownership sale"
      },
      {
        "full_name": "Nimco Said Warsame",
        "phone": "0900000115",
        "national_id": "PL-ID-00115",
        "city": "Burtinle",
        "district": "Central",
        "address": "Central, Burtinle",
        "occupation": "Shop owner",
        "gender": "Female",
        "date": "2023-03-03",
        "reason": "Inheritance"
      }
    ],
    "stolen": false,
    "wanted": false
  },
  {
    "plate": "EY604",
    "chassis": "JT2013EY604006X",
    "engine": "ENEY60406",
    "make": "Mitsubishi",
    "model": "Canter",
    "year": 2013,
    "color": "White",
    "type": "Truck",
    "fuel": "Diesel",
    "trans": "Manual",
    "expiry": "2027-04-22",
    "owners": [
      {
        "full_name": "Abdullahi Farah Musse",
        "phone": "0900000116",
        "national_id": "PL-ID-00116",
        "city": "Eyl",
        "district": "Central",
        "address": "Central, Eyl",
        "occupation": "Fisherman",
        "gender": "Male",
        "date": "2020-05-11",
        "reason": "Initial registration"
      },
      {
        "full_name": "Hassan Mohamed Ismail",
        "phone": "0900000117",
        "national_id": "PL-ID-00117",
        "city": "Garowe",
        "district": "Israac",
        "address": "Israac, Garowe",
        "occupation": "Transport operator",
        "gender": "Male",
        "date": "2024-01-27",
        "reason": "Ownership sale"
      }
    ],
    "stolen": false,
    "wanted": false
  },
  {
    "plate": "BD271",
    "chassis": "JT2011BD271007X",
    "engine": "ENBD27107",
    "make": "Suzuki",
    "model": "Escudo",
    "year": 2011,
    "color": "Red",
    "type": "SUV",
    "fuel": "Petrol",
    "trans": "Manual",
    "expiry": "2027-08-14",
    "owners": [
      {
        "full_name": "Muna Hassan Yusuf",
        "phone": "0900000118",
        "national_id": "PL-ID-00118",
        "city": "Badhan",
        "district": "Central",
        "address": "Central, Badhan",
        "occupation": "Teacher",
        "gender": "Female",
        "date": "2022-06-06",
        "reason": "Initial registration"
      }
    ],
    "stolen": false,
    "wanted": false
  },
  {
    "plate": "DH845",
    "chassis": "JT2014DH845008X",
    "engine": "ENDH84508",
    "make": "Toyota",
    "model": "Probox",
    "year": 2014,
    "color": "White",
    "type": "Van",
    "fuel": "Petrol",
    "trans": "Automatic",
    "expiry": "2027-02-28",
    "owners": [
      {
        "full_name": "Faisal Abdirizak Jama",
        "phone": "0900000119",
        "national_id": "PL-ID-00119",
        "city": "Dhahar",
        "district": "Central",
        "address": "Central, Dhahar",
        "occupation": "Courier",
        "gender": "Male",
        "date": "2019-12-01",
        "reason": "Initial registration"
      },
      {
        "full_name": "Ubah Abdi Dahir",
        "phone": "0900000120",
        "national_id": "PL-ID-00120",
        "city": "Bosaso",
        "district": "Raf Raf",
        "address": "Raf Raf, Bosaso",
        "occupation": "Caterer",
        "gender": "Female",
        "date": "2021-10-21",
        "reason": "Ownership sale"
      },
      {
        "full_name": "Ilyas Ahmed Farah",
        "phone": "0900000121",
        "national_id": "PL-ID-00121",
        "city": "Dhahar",
        "district": "Central",
        "address": "Central, Dhahar",
        "occupation": "Courier",
        "gender": "Male",
        "date": "2025-08-09",
        "reason": "Ownership sale"
      }
    ],
    "stolen": false,
    "wanted": false
  },
  {
    "plate": "GW902",
    "chassis": "JT2009GW902009X",
    "engine": "ENGW90209",
    "make": "Toyota",
    "model": "Vitz",
    "year": 2009,
    "color": "Blue",
    "type": "Sedan",
    "fuel": "Petrol",
    "trans": "Automatic",
    "expiry": "2025-11-30",
    "owners": [
      {
        "full_name": "Deeqa Omar Mohamed",
        "phone": "0900000122",
        "national_id": "PL-ID-00122",
        "city": "Garowe",
        "district": "Hodan",
        "address": "Hodan, Garowe",
        "occupation": "Accountant",
        "gender": "Female",
        "date": "2017-05-15",
        "reason": "Initial registration"
      },
      {
        "full_name": "Samira Abdi Hussein",
        "phone": "0900000123",
        "national_id": "PL-ID-00123",
        "city": "Galkayo",
        "district": "Garsoor",
        "address": "Garsoor, Galkayo",
        "occupation": "Midwife",
        "gender": "Female",
        "date": "2020-03-09",
        "reason": "Ownership sale"
      },
      {
        "full_name": "Abdiaziz Musse Ali",
        "phone": "0900000124",
        "national_id": "PL-ID-00124",
        "city": "Garowe",
        "district": "Wadajir",
        "address": "Wadajir, Garowe",
        "occupation": "Mechanic",
        "gender": "Male",
        "date": "2023-07-30",
        "reason": "Ownership sale"
      }
    ],
    "stolen": false,
    "wanted": false
  }
];

export const EXAMPLE_PEOPLE: ExamplePerson[] = [
  {
    "full_name": "Abdikarim Yusuf Ali",
    "phone": "0900000301",
    "national_id": "PL-ID-00301",
    "city": "Garowe",
    "district": "Hodan",
    "address": "Hodan, Garowe",
    "occupation": "Driver",
    "gender": "Male"
  },
  {
    "full_name": "Halima Ahmed Jama",
    "phone": "0900000302",
    "national_id": "PL-ID-00302",
    "city": "Bosaso",
    "district": "Bulo Elay",
    "address": "Bulo Elay, Bosaso",
    "occupation": "Trader",
    "gender": "Female"
  },
  {
    "full_name": "Said Mohamed Hersi",
    "phone": "0900000303",
    "national_id": "PL-ID-00303",
    "city": "Galkayo",
    "district": "Garsoor",
    "address": "Garsoor, Galkayo",
    "occupation": "Mechanic",
    "gender": "Male"
  },
  {
    "full_name": "Nasra Abdi Farah",
    "phone": "0900000304",
    "national_id": "PL-ID-00304",
    "city": "Qardho",
    "district": "Central",
    "address": "Central, Qardho",
    "occupation": "Teacher",
    "gender": "Female"
  },
  {
    "full_name": "Mukhtar Ali Osman",
    "phone": "0900000305",
    "national_id": "PL-ID-00305",
    "city": "Garowe",
    "district": "Israac",
    "address": "Israac, Garowe",
    "occupation": "Contractor",
    "gender": "Male"
  },
  {
    "full_name": "Zamzam Hassan Mohamud",
    "phone": "0900000306",
    "national_id": "PL-ID-00306",
    "city": "Burtinle",
    "district": "Central",
    "address": "Central, Burtinle",
    "occupation": "Shop owner",
    "gender": "Female"
  },
  {
    "full_name": "Jama Abdullahi Warsame",
    "phone": "0900000307",
    "national_id": "PL-ID-00307",
    "city": "Eyl",
    "district": "Central",
    "address": "Central, Eyl",
    "occupation": "Fisherman",
    "gender": "Male"
  },
  {
    "full_name": "Hibo Said Ahmed",
    "phone": "0900000308",
    "national_id": "PL-ID-00308",
    "city": "Bosaso",
    "district": "Raf Raf",
    "address": "Raf Raf, Bosaso",
    "occupation": "Nurse",
    "gender": "Female"
  },
  {
    "full_name": "Farah Ismail Musse",
    "phone": "0900000309",
    "national_id": "PL-ID-00309",
    "city": "Badhan",
    "district": "Central",
    "address": "Central, Badhan",
    "occupation": "Farmer",
    "gender": "Male"
  },
  {
    "full_name": "Sucaad Omar Ali",
    "phone": "0900000310",
    "national_id": "PL-ID-00310",
    "city": "Galkayo",
    "district": "Israac",
    "address": "Israac, Galkayo",
    "occupation": "Accountant",
    "gender": "Female"
  },
  {
    "full_name": "Abdirizak Hussein Jama",
    "phone": "0900000311",
    "national_id": "PL-ID-00311",
    "city": "Dhahar",
    "district": "Central",
    "address": "Central, Dhahar",
    "occupation": "Courier",
    "gender": "Male"
  },
  {
    "full_name": "Maryan Abdikadir Nur",
    "phone": "0900000312",
    "national_id": "PL-ID-00312",
    "city": "Garowe",
    "district": "Wadajir",
    "address": "Wadajir, Garowe",
    "occupation": "Civil servant",
    "gender": "Female"
  }
];
