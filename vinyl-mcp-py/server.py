import os 
from dotenv import load_dotenv
from pymongo import MongoClient
from mcp.server.mcpserver import MCPServer    

load_dotenv()

mcp = MCPServer("CVS-mongodb-MCP")

MONGO_URL = os.getenv("MONGO_URL")
if not MONGO_URL:
    raise ValueError("MONGO_URL salah/belum di isi di .env")

client = MongoClient(MONGO_URL)
db = client.get_default_database()

@mcp.tool()
def list_collections() -> list[str]:
    return db.list_collection_names()

#db.list_colletions_name itu fungsi bawaan dari si pymongo buat ambil list nama koleksi yang ada 

@mcp.tool()
def get_order_by_id(order_id: str) -> dict:
    order = db["orders"].find_one(
        {"order_id": order_id},
        {"_id": 0, "order_id": 1, "status": 1, "total_price": 1, "items": 1, "created": 1},
    )

    if not order:
        return {"error": f"Order {order_id} tidak ditemukan."}

    return {
        "order_id": order.get("order_id"),
        "status": order.get("status"),
        "total_price": order.get("total_price"),
        "item_count": len(order.get("items", [])),
        "created": str(order.get("created", "")),
    }

if __name__ == "__main__":
    mcp.run()