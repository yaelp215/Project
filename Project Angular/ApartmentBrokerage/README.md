# 🏢 Real Estate Brokerage System  
מערכת תיווך נכסים – Full Stack

---

## 📌 תיאור הפרויקט

פרויקט זה הינו **מערכת תיווך נכסים מלאה (Full Stack)**, המאפשרת:

- העלאת נכסים חדשים למכירה / השכרה  
- עדכון נכס קיים במערכת
- בחירת מתווך אישי לכל נכס  
- קטלוג נכסים מפורט לציבור הרחב  
- חיפוש וסינון נכסים לפי קריטריונים  
- הצגת מידע טכני ופרטי התקשרות  
- העלאת תמונות ושמירתן בשרת  
- לקבוע תאריך פגישה למתווך


המערכת בנויה מארכיטקטורת Client–Server:

- **Angular** – צד לקוח  
- **ASP.NET Core (C#)** – צד שרת  
- **SQL Server (SSMS)** – בסיס נתונים  
- שימוש ב־**Stored Procedures **  

---



## 🗄️ מבנה בסיס הנתונים

### טבלאות:
- Properties  
- Brokers  
- Brokers_Apartment  
- PropertyMedia  
- PropertyFeatures  
- Property_PropertyFeatures  
- property_type  
- Property_PropertyTypes  
- property_status  
- Property_property_status  
- air_directions  
- Properties_AirDirections  

---

## 🔗 קשרים בין הטבלאות

### Brokers_Apartment
- apartment_id → Properties.id  
- broker_id → Brokers.idBroker  

### Properties_AirDirections
- property_id → Properties.id  
- direction_id → air_directions.id  

### Property_property_status
- PropertyId → Properties.id  
- PropertyStatusId → property_status.StatusId  

### Property_PropertyFeatures
- PropertyId → Properties.id  
- FeatureId → PropertyFeatures.FeatureId  

### Property_PropertyTypes
- PropertyId → Properties.id  
- PropertyTypeId → property_type.PropertyTypeId  

### PropertyMedia
- property_id → Properties.id  

---

## 🛠️ Stored Procedures

### יצירה ועדכון
- CreateBroker  
- CreateFullProperty  
- UpdateProperty  
- UpdatePropertyFull  
- UpdatePropertyAirDi  
- UpdatePropertyFeatu  
- UpdatePropertyStatus  
- UpdatePropertyTypes  

### שליפה
- GetAllProperties  
- GetPropertyById  
- SearchProperties  
- GetAllBrokers  
- GetBrokerById  
- GetAllPropertyTypes  
- GetAllPropertyStatus  
- GetAllAirDirections  
- GetAllFeatures  

---

## 🔄 זרימת עבודה

Angular ➜ ASP.NET Core API ➜ SQL Server  
כל בקשה כוללת:
- שם Stored Procedure  
- פרמטרים דינמיים  
והתוצאה מוחזרת כ־JSON.

העלאת נכסים עם תמונות מתבצעת דרך Endpoint ייעודי השומר קבצים בשרת.

---

## ▶️ הרצת הפרויקט

### בסיס נתונים
- פתיחת SSMS  
- הרצת טבלאות ו־Stored Procedures  

### צד שרת
- פתיחה ב־Visual Studio  
- הרצת ה־API  
- כתובת: https://localhost:7015  

### צד לקוח
```bash
npm install
ng serve
```

---