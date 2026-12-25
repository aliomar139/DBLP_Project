"""Build author_momentum table in DuckDB."""
import time
import duckdb

if __package__:
    from .build_intelligence_tables import DB_PATH, build_author_momentum
else:
    from build_intelligence_tables import DB_PATH, build_author_momentum

def build_momentum():
    t0 = time.time()
    print("Connecting to DuckDB...")
    con = duckdb.connect(str(DB_PATH))
    print("Computing Research Momentum Scores...")
    build_author_momentum(con)

    count = con.execute("SELECT COUNT(*) FROM author_momentum").fetchone()[0]
    sample = con.execute("SELECT author_id, name, momentum_rank, momentum_score, primary_topic, explanation FROM author_momentum LIMIT 3").fetchall()
    print(f"Indexed {count:,} researchers in author_momentum ({time.time()-t0:.1f}s)")
    for s in sample:
        print(" ", s)
    con.close()

if __name__ == "__main__":
    build_momentum()

