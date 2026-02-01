using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Data;
using System.Collections.Generic;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Project.Controllers;

namespace Project.Controllers
{
    // הגדרת מודל הבקשה (Request)
    public class ExecRequest
    {
        public string ProcedureName { get; set; }
        public Dictionary<string, object> Parameters { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class ExecController : ControllerBase
    {
        // מחרוזת החיבור שלך
        private readonly string _connectionString = "Server=DESKTOP-JON5DFV;Database=ApartmentBrokerage;Trusted_Connection=True;TrustServerCertificate=True;";
        [HttpPost("AddPropertyWithImages")]
        [DisableRequestSizeLimit] // מאפשר העלאת קבצים גדולים ללא חסימה


        public IActionResult AddPropertyWithImages()
        {
            try
            {
                var form = Request.Form;

                if (!form.ContainsKey("request"))
                {
                    return BadRequest(new { Error = "המפתח 'request' חסר" });
                }

                var jsonOptions = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                var execRequest = JsonSerializer.Deserialize<ExecRequest>(form["request"], jsonOptions);

                // --- 1. טיפול בכל הקבצים ושמירה פיזית בשרת ---
                var files = form.Files.GetFiles("images");
                List<string> savedFileNames = new List<string>();

                foreach (var file in files)
                {
                    // יצירת שם ייחודי לכל קובץ (GUID) כדי למנוע דריסה
                    var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
                    var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");

                    if (!Directory.Exists(uploadsPath))
                    {
                        Directory.CreateDirectory(uploadsPath);
                    }

                    var filePath = Path.Combine(uploadsPath, fileName);

                    using (var stream = new FileStream(filePath, FileMode.Create))
                    {
                        file.CopyTo(stream);
                    }

                    savedFileNames.Add(fileName); // הוספת השם החדש לרשימה
                }

                // חיבור כל השמות למחרוזת אחת מופרדת בפסיקים (למשל: "guid1.jpg,guid2.png")
                string finalFileNames = string.Join(",", savedFileNames);

                // --- 2. עדכון בסיס הנתונים (SQL) ---
                using (SqlConnection connection = new SqlConnection(_connectionString))
                {
                    using (SqlCommand command = new SqlCommand(execRequest.ProcedureName, connection))
                    {
                        command.CommandType = CommandType.StoredProcedure;

                        if (execRequest.Parameters != null)
                        {
                            foreach (var param in execRequest.Parameters)
                            {
                                string paramName = param.Key.StartsWith("@") ? param.Key : "@" + param.Key;
                                object value;

                                // אם זה הפרמטר של התמונות, נזריק לו את מחרוזת השמות שיצרנו
                                if (paramName.ToLower() == "@photos_and_videos")
                                {
                                    value = finalFileNames;
                                }
                                else
                                {
                                    value = param.Value is JsonElement element ? ExtractValue(element) : param.Value;
                                }

                                command.Parameters.AddWithValue(paramName, value ?? DBNull.Value);
                            }
                        }

                        // הגנה למקרה שהפרמטר לא נשלח מהאנגולר
                        if (!command.Parameters.Contains("@photos_and_videos"))
                        {
                            command.Parameters.AddWithValue("@photos_and_videos", (object)finalFileNames ?? DBNull.Value);
                        }

                        connection.Open();
                        command.ExecuteNonQuery();
                    }
                }

                return Ok(new { Message = "הנכס וכל התמונות נשמרו בהצלחה!", FileNames = finalFileNames });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Error = "שגיאה בשמירת התמונות או ב-SQL", Details = ex.Message });
            }
        }

        [HttpPost("UpdatePropertyWithImages")]
        [DisableRequestSizeLimit]
        public IActionResult UpdatePropertyWithImages()
        {
            try
            {
                var form = Request.Form;

                if (!form.ContainsKey("request"))
                {
                    return BadRequest(new { Error = "המפתח 'request' חסר" });
                }

                var jsonOptions = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                var execRequest = JsonSerializer.Deserialize<ExecRequest>(form["request"], jsonOptions);

                // --- 1. טיפול בקבצים חדשים (אם הועלו) ---
                var files = form.Files.GetFiles("images");
                List<string> savedFileNames = new List<string>();

                foreach (var file in files)
                {
                    var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
                    var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");

                    if (!Directory.Exists(uploadsPath))
                    {
                        Directory.CreateDirectory(uploadsPath);
                    }

                    var filePath = Path.Combine(uploadsPath, fileName);
                    using (var stream = new FileStream(filePath, FileMode.Create))
                    {
                        file.CopyTo(stream);
                    }
                    savedFileNames.Add(fileName);
                }

                // המרת רשימת השמות למחרוזת פסיקים
                string newFilesString = string.Join(",", savedFileNames);

                // --- 2. עדכון בסיס הנתונים ---
                using (SqlConnection connection = new SqlConnection(_connectionString))
                {
                    using (SqlCommand command = new SqlCommand(execRequest.ProcedureName, connection))
                    {
                        command.CommandType = CommandType.StoredProcedure;

                        if (execRequest.Parameters != null)
                        {
                            foreach (var param in execRequest.Parameters)
                            {
                                string paramName = param.Key.StartsWith("@") ? param.Key : "@" + param.Key;
                                object value;

                                // הזרקת שמות הקבצים לפרמטר המתאים
                                if (paramName.ToLower() == "@photos_and_videos")
                                {
                                    // כאן את יכולה להחליט: להחליף את הישן או לשרשר. 
                                    // כרגע הקוד מחליף לערך החדש שהועלה.
                                    value = newFilesString;
                                }
                                else
                                {
                                    value = param.Value is JsonElement element ? ExtractValue(element) : param.Value;
                                }

                                command.Parameters.AddWithValue(paramName, value ?? DBNull.Value);
                            }
                        }

                        // הגנה: אם הפרמטר לא נשלח מהפרונט, נוסיף אותו ידנית
                        if (!command.Parameters.Contains("@photos_and_videos"))
                        {
                            command.Parameters.AddWithValue("@photos_and_videos", (object)newFilesString ?? DBNull.Value);
                        }

                        connection.Open();
                        command.ExecuteNonQuery();
                    }
                }

                return Ok(new { Message = "הנכס עודכן בהצלחה!", NewFiles = newFilesString });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Error = "שגיאה בעדכון הנכס", Details = ex.Message });
            }
        }



        [HttpPost]
        public IActionResult ExecuteProcedure([FromBody] ExecRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.ProcedureName))
            {
                return BadRequest(new { Error = "Procedure name is required" });
            }

            try
            {
                using (SqlConnection connection = new SqlConnection(_connectionString))
                {
                    using (SqlCommand command = new SqlCommand(request.ProcedureName, connection))
                    {
                        command.CommandType = CommandType.StoredProcedure;

                        // לולאה חכמה להוספת פרמטרים עם המרת סוגי נתונים
                        if (request.Parameters != null)
                        {
                            foreach (var param in request.Parameters)
                            {
                                string paramName = param.Key.StartsWith("@") ? param.Key : "@" + param.Key;

                                // חילוץ הערך האמיתי מתוך ה-JsonElement
                                object value = param.Value;
                                if (value is JsonElement element)
                                {
                                    value = ExtractValue(element);
                                }

                                command.Parameters.AddWithValue(paramName, value ?? DBNull.Value);
                            }
                        }

                        connection.Open();

                        SqlDataAdapter adapter = new SqlDataAdapter(command);
                        DataTable dataTable = new DataTable();
                        adapter.Fill(dataTable);

                        // המרה של הטבלה לרשימת אובייקטים (JSON)
                        var results = new List<Dictionary<string, object>>();
                        foreach (DataRow row in dataTable.Rows)
                        {
                            var dict = new Dictionary<string, object>();
                            foreach (DataColumn col in dataTable.Columns)
                            {
                                dict[col.ColumnName] = row[col] == DBNull.Value ? null : row[col];
                            }
                            results.Add(dict);
                        }

                        return Ok(results);
                    }
                }
            }
            catch (Exception ex)
            {
                return BadRequest(new { Error = ex.Message });
            }
        }

        // פונקציית עזר להמרת הנתונים מ-JSON לטיפוסים ש-SQL מבין
        private object ExtractValue(JsonElement element)
        {
            switch (element.ValueKind)
            {
                case JsonValueKind.String:
                    return element.GetString();
                case JsonValueKind.Number:
                    if (element.TryGetInt32(out int intVal)) return intVal;
                    if (element.TryGetInt64(out long longVal)) return longVal;
                    return element.GetDecimal();
                case JsonValueKind.True:
                    return true;
                case JsonValueKind.False:
                    return false;
                case JsonValueKind.Null:
                    return DBNull.Value;
                default:
                    return element.GetRawText();
            }
        }










    }
}












