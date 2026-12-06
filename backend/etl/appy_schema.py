#they connect our schema with cricket.db
import sqlite3

connection = sqlite3.connect("cricket_full_test.db")

with open("backend/etl/schema.sql", "r") as file:
    schema = file.read()

connection.executescript(schema)

connection.commit()
connection.close()

print("Schema created successfully")


