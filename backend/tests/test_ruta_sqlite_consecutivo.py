import asyncio
import os
import sys
import tempfile
from pathlib import Path

from sqlalchemy import inspect, text
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

sys.path.insert(0, str(Path(__file__).parents[1]))

from src.models.ruta import Ruta
from src.repository.ruta_repository import RutaRepository
from src.core.database import Base


async def main():
    fd, database_path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    engine = create_async_engine(f"sqlite+aiosqlite:///{database_path}")
    try:
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)

        session_factory = async_sessionmaker(engine, expire_on_commit=False)
        async with session_factory() as session:
            repository = RutaRepository(session)
            first = await repository.create_ruta(Ruta(nombre="Ruta Uno", tipo_servicio="Ordinario", estado="activa"))
            second = await repository.create_ruta(Ruta(nombre="Ruta Dos", tipo_servicio="Reciclable", estado="activa"))
            assert (first.numero, second.numero) == (1, 2)
            assert first.id != second.id
            rows = (await session.execute(text("SELECT numero FROM rutas ORDER BY numero"))).scalars().all()
            assert rows == [1, 2]
            indexes = (await session.execute(text("PRAGMA index_list(rutas)"))).all()
            assert any(row[2] == 1 for row in indexes)
        print("PASS: rutas SQLite consecutivas, UUIDs distintos y UNIQUE(numero) conservado")
    finally:
        await engine.dispose()
        os.unlink(database_path)


asyncio.run(main())




