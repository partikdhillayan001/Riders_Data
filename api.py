from db_conn import get_connection

def fetch_data():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM rider_insurance_details LIMIT 10;")
            results = cur.fetchall()
            for row in results:
                print(row)
                
def save_data(data):
    with get_connection() as conn:
        with conn.cursor() as cur:
            # Example insert statement; adjust according to your table schema
            cur.execute(
                "INSERT INTO rider_insurance_details (column1, column2) VALUES (%s, %s);",
                (data['column1'], data['column2'])
            )
            conn.commit()
                
                
if __name__ == "__main__":
    fetch_data()