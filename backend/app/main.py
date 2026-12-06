
from fastapi import FastAPI,Query,HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3
from jose import jwt 

SECRET_KEY = "my-cricket-project-secret-key"
ALGORITHM = "HS256"




app = FastAPI()
app.add_middleware(
    CORSMiddleware,

    
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# Verify JWT token

def verify_token(token: str):

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        return payload

    except Exception:
        return None


# Sign Up
class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


@app.post("/signup")
def signup(user: SignupRequest):
    connection = sqlite3.connect("cricket_full_test.db")
    cursor = connection.cursor()

    cursor.execute(
        "SELECT id FROM users WHERE email = ?",
        (user.email,)
    )

    if cursor.fetchone():
        connection.close()
        return {"message": "Email already registered"}

    cursor.execute(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        (user.name, user.email, user.password)
    )

    connection.commit()
    connection.close()

    return {"message": "Signup successful"}


# Login
class LoginRequest(BaseModel):
    email: str
    password: str


@app.post("/login")
def login(user: LoginRequest):
    connection = sqlite3.connect("cricket_full_test.db")
    cursor = connection.cursor()

    cursor.execute(
        "SELECT id, name FROM users WHERE email = ? AND password = ?",
        (user.email, user.password)
    )

    result = cursor.fetchone()
    connection.close()

    if result is None:
        return {"message": "Invalid email or password"}

    token_data = {
        "user_id": result[0],
        "name": result[1]
    }

    token = jwt.encode(
        token_data,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return {
        "message": "Login successful",
        "access_token": token,
        "user_id": result[0],
        "name": result[1]
    }


# Get Matches with pagination

@app.get("/matches")
def get_matches(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    team: str = None,
    venue: str = None,
    match_type: str = None,
    start_date: str = None,
    end_date: str = None,
    season: str = None,
    token: str = Query(...)
):
    user = verify_token(token)

    if user is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    connection = sqlite3.connect("cricket_full_test.db")
    cursor = connection.cursor()

    conditions = []
    params = []

    if team:
        conditions.append("""
            EXISTS (
                SELECT 1 FROM innings i
                WHERE i.match_id = matches.match_id
                AND i.batting_team LIKE ?
            )
        """)
        params.append(f"%{team}%")

    if venue:
        conditions.append("venue LIKE ?")
        params.append(f"%{venue}%")

    if match_type:
        conditions.append("match_type = ?")
        params.append(match_type)

    if start_date:
        conditions.append("start_date >= ?")
        params.append(start_date)

    if end_date:
        conditions.append("start_date <= ?")
        params.append(end_date)

    if season:
        conditions.append("season = ?")
        params.append(season)

    where_clause = ""
    if conditions:
        where_clause = "WHERE " + " AND ".join(conditions)

    cursor.execute(
        f"SELECT COUNT(*) FROM matches {where_clause}",
        params
    )
    total_matches = cursor.fetchone()[0]

    offset = (page - 1) * limit

    cursor.execute(f"""
        SELECT
            matches.match_id,
            matches.start_date,
            matches.match_type,
            matches.venue,
            matches.season,
            matches.winner,
            (
                SELECT GROUP_CONCAT(team)
                FROM (
                    SELECT DISTINCT batting_team AS team
                    FROM innings
                    WHERE innings.match_id = matches.match_id
                    ORDER BY innings_number
                )
            ) AS teams
        FROM matches
        {where_clause}
        ORDER BY matches.start_date DESC, matches.match_id DESC
        LIMIT ? OFFSET ?
    """, params + [limit, offset])

    rows = cursor.fetchall()
    connection.close()

    result = []

    for row in rows:
        result.append({
            "match_id": row[0],
            "date": row[1],
            "format": row[2],
            "venue": row[3],
            "season": row[4],
            "winner": row[5],
            "teams": row[6].replace(",", " vs ") if row[6] else "Unknown"
        })

    return {
        "page": page,
        "limit": limit,
        "total_matches": total_matches,
        "total_pages": (total_matches + limit - 1) // limit,
        "matches": result
    }


# Get single match
@app.get("/matches/{match_id}")
def get_match(
    match_id: int,
    token:str =Query(...)
 ):
    user=verify_token(token)
    if user is None:

     
      return{"message:""invalid or expire token"}
    
    connection = sqlite3.connect("cricket_full_test.db")
    cursor = connection.cursor()

    cursor.execute("""
        SELECT match_id, city, start_date, end_date, gender,
               match_type, season, team_type, venue,
               winner, toss_winner, toss_decision
        FROM matches
        WHERE match_id = ?
    """, (match_id,))

    match = cursor.fetchone()
    connection.close()

    if match is None:
        raise HTTPException (status_code=404,
    detail="match not found")

    
    return {
        "match_id": match[0],
        "city": match[1],
        "start_date": match[2],
        "end_date": match[3],
        "gender": match[4],
        "match_type": match[5],
        "season": match[6],
        "team_type": match[7],
        "venue": match[8],
        "winner": match[9],
        "toss_winner": match[10],
        "toss_decision": match[11]
    }


# Get player batting stats
@app.get("/players/{player_id}/batting")
def get_player_batting(player_id: str,token:str =Query(...)):
    user=verify_token(token)
    if user is None:
            return{"message:""invalid or expire token"}

    connection = sqlite3.connect("cricket_full_test.db")
    cursor = connection.cursor()

    cursor.execute("""
        SELECT player_name
        FROM players
        WHERE player_id = ?
    """, (player_id,))

    player = cursor.fetchone()

    if player is None:
        connection.close()
        raise
    HTTPException(status_code=404,
    detail="player not found")
        
        

    player_name = player[0]

    cursor.execute("""
        SELECT COUNT(*) AS balls,
               SUM(batter_runs) AS runs
        FROM deliveries
        WHERE batter = ?
    """, (player_name,))

    stats = cursor.fetchone()
    connection.close()

    return {
        "player_id": player_id,
        "player_name": player_name,
        "balls": stats[0],
        "runs": stats[1]
    }


# Get player bowling stats
@app.get("/players/{player_id}/bowling")
def get_player_bowling(player_id: str,token:str =Query(...)):
    user=verify_token(token)
    if user is None:
      return{"message:""invalid or expire token"}
    

    connection = sqlite3.connect("cricket_full_test.db")
    cursor = connection.cursor()

    cursor.execute("""
        SELECT player_name
        FROM players
        WHERE player_id = ?
    """, (player_id,))

    player = cursor.fetchone()

    if player is None:
        connection.close()
        raise
    HTTPException(status_code=404),
    detail="player not found"
        
        

    player_name = player[0]

    cursor.execute("""
        SELECT COUNT(*) AS balls_bowled,
               SUM(total_runs) AS runs_conceded
        FROM deliveries
        WHERE bowler = ?
    """, (player_name,))

    stats = cursor.fetchone()
    connection.close()

    return {
        "player_id": player_id,
        "player_name": player_name,
        "balls_bowled": stats[0],
        "runs_conceded": stats[1]
    }




# Get team matches

@app.get("/teams/{team}")
def get_team_matches(team: str,page:int=Query(1,ge=1),limit:int=Query(10,ge=1,le=100),token:str =Query(...)):
    user=verify_token(token)
    if user is None:
                return{"message:""invalid or expire token"}
    

    connection = sqlite3.connect("cricket_full_test.db")
    cursor = connection.cursor()

    offset=(page-1)*limit
    cursor.execute("""
        SELECT match_id, city, match_type, season, venue, winner
        FROM matches
        WHERE winner = ?
        ORDER BY match_id
        limit ? offset ?
    """, (team,limit,offset))

    matches = cursor.fetchall()
    connection.close()
    if not matches:
     raise
    HTTPException(status_code=404),
    detail="team not found"
    

    result = []

    for match in matches:
        result.append({
            "match_id": match[0],
            "city": match[1],
            "match_type": match[2],
            "season": match[3],
            "venue": match[4],
            "winner": match[5]
        })

    return result


# Get batting leaderboard

@app.get("/stats/leaderboard")
def get_leaderboard(page:int=Query(1,ge=1),limit:int =Query(10,ge=1,le=100),token:str =Query(...)):
    user=verify_token(token)
    if user is None:
         return{"message:""invalid or expire token"}
        
    

    connection = sqlite3.connect("cricket_full_test.db")
    cursor = connection.cursor()
    offset=(page-1)*limit
    cursor.execute("""
        SELECT batter,
               COUNT(*) AS balls,
               SUM(batter_runs) AS runs
        FROM deliveries
        GROUP BY batter
        ORDER BY runs DESC
        limit ? offset ?
    """,(limit,offset))

    players = cursor.fetchall()
    connection.close()

    result = []

    for player in players:
        result.append({
            "player_name": player[0],
            "balls": player[1],
            "runs": player[2]
        })

    return result
