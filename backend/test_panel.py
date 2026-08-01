"""Tests de las rutas que consume el panel.

El foco esta en RF-31 / RNF-05: el k-anonimato tiene que estar implementado de
verdad, no simulado. Estos tests comprueban que un sector por debajo del umbral
**no aparezca en la respuesta**, ni siquiera con el conteo en cero: si llegara
al navegador, el filtro seria decorativo.
"""

from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

import main
from main import K_ANONIMATO, app


@pytest.fixture
def cliente():
    main._memoria.clear()
    main._envios.clear()
    return TestClient(app)


def sembrar(sector: str, cantidad: int, **extra) -> None:
    """Mete reportes directamente en el almacen, sin pasar por el endpoint."""
    for i in range(cantidad):
        registro = {
            "sector": sector,
            "fecha": (date.today() - timedelta(days=i)).isoformat(),
            "modalidad": "extorsion",
            "rango_monto": "500-1500",
            "hash_numero": f"{i:064d}",
            "hash_cuenta": f"{i:064d}",
            "recibido_en": "2026-08-01T00:00:00+00:00",
        }
        registro.update(extra)
        main._memoria.append(registro)


class TestKAnonimatoEnElMapa:
    def test_un_sector_con_el_umbral_justo_si_aparece(self, cliente):
        sembrar("Ate", K_ANONIMATO)

        celdas = cliente.get("/mapa").json()["celdas"]

        assert [c["sector"] for c in celdas] == ["Ate"]

    def test_un_sector_por_debajo_del_umbral_no_aparece(self, cliente):
        sembrar("Miraflores", K_ANONIMATO - 1)

        celdas = cliente.get("/mapa").json()["celdas"]

        assert celdas == []

    def test_el_sector_oculto_no_aparece_ni_con_su_nombre(self, cliente):
        # Lo que importa no es solo que no se dibuje: es que el nombre del
        # sector no viaje al navegador.
        sembrar("Ate", 5)
        sembrar("San Isidro", 1)

        cuerpo = cliente.get("/mapa").text

        assert "Ate" in cuerpo
        assert "San Isidro" not in cuerpo

    def test_se_informa_cuantos_sectores_quedaron_ocultos(self, cliente):
        # El panel puede decir "hay N sectores con datos insuficientes" sin
        # revelar cuales son.
        sembrar("Ate", 5)
        sembrar("San Isidro", 1)
        sembrar("Barranco", 2)

        respuesta = cliente.get("/mapa").json()

        assert respuesta["sectores_ocultos"] == 2
        assert respuesta["umbral"] == K_ANONIMATO

    def test_los_reportes_individuales_nunca_se_devuelven(self, cliente):
        sembrar("Ate", 5)

        cuerpo = cliente.get("/mapa").text

        # Ni hashes ni fechas de reportes sueltos: solo el agregado.
        assert "hash_numero" not in cuerpo
        assert "recibido_en" not in cuerpo

    def test_las_celdas_vienen_de_mayor_a_menor(self, cliente):
        sembrar("Ate", 4)
        sembrar("Comas", 9)

        celdas = cliente.get("/mapa").json()["celdas"]

        assert [c["sector"] for c in celdas] == ["Comas", "Ate"]


class TestMetricas:
    def test_sin_datos_no_inventa_un_sector_critico(self, cliente):
        datos = cliente.get("/metricas").json()

        assert datos["total_historico"] == 0
        assert datos["sector_mas_afectado"] is None

    def test_no_se_nombra_un_sector_que_no_alcanza_el_umbral(self, cliente):
        # Aunque sea el que mas reportes tiene, nombrarlo seria justo lo que el
        # k-anonimato evita.
        sembrar("San Isidro", K_ANONIMATO - 1)

        assert cliente.get("/metricas").json()["sector_mas_afectado"] is None

    def test_se_nombra_el_sector_critico_cuando_supera_el_umbral(self, cliente):
        sembrar("Ate", 4)
        sembrar("Comas", 8)

        assert cliente.get("/metricas").json()["sector_mas_afectado"] == "Comas"

    def test_sin_periodo_anterior_la_variacion_es_nula(self, cliente):
        # Mejor no dar un porcentaje que inventar una comparacion contra cero.
        sembrar("Ate", 4)

        assert cliente.get("/metricas").json()["variacion_porcentual"] is None


class TestPatrones:
    def test_un_numero_que_se_repite_lo_suficiente_aparece(self, cliente):
        for _ in range(K_ANONIMATO):
            main._memoria.append(
                {
                    "sector": "Ate",
                    "fecha": date.today().isoformat(),
                    "modalidad": "extorsion",
                    "rango_monto": "500-1500",
                    "hash_numero": "c" * 64,
                    "hash_cuenta": "d" * 64,
                }
            )

        patrones = cliente.get("/patrones").json()["patrones"]

        assert len(patrones) == 1
        assert patrones[0]["repeticiones"] == K_ANONIMATO

    def test_el_identificador_va_enmascarado(self, cliente):
        for _ in range(K_ANONIMATO):
            main._memoria.append(
                {
                    "sector": "Ate",
                    "fecha": date.today().isoformat(),
                    "modalidad": "extorsion",
                    "rango_monto": "500-1500",
                    "hash_numero": "c" * 64,
                    "hash_cuenta": "d" * 64,
                }
            )

        cuerpo = cliente.get("/patrones").text

        # El hash completo no sale del servidor.
        assert "c" * 64 not in cuerpo
        assert "…" in cuerpo

    def test_un_numero_que_aparece_pocas_veces_no_es_patron(self, cliente):
        main._memoria.append(
            {
                "sector": "Ate",
                "fecha": date.today().isoformat(),
                "modalidad": "extorsion",
                "rango_monto": "500-1500",
                "hash_numero": "e" * 64,
                "hash_cuenta": "f" * 64,
            }
        )

        assert cliente.get("/patrones").json()["patrones"] == []


class TestFiltroPorMunicipalidad:
    """El panel de una municipalidad tiene que mostrar SU distrito.

    Antes el distrito solo cambiaba el titulo de la cabecera y el centro del
    mapa: las cifras eran las mismas para cualquiera que entrara. Un comite de
    Independencia veia los numeros de todo Lima.
    """

    def test_las_metricas_cuentan_solo_el_distrito_pedido(self, cliente):
        sembrar("Independencia", 5)
        sembrar("San Juan de Lurigancho", 20)

        datos = cliente.get("/metricas", params={"sector": "Independencia"}).json()

        assert datos["total_historico"] == 5
        assert datos["sector"] == "Independencia"

    def test_sin_sector_se_devuelve_el_agregado_de_todos(self, cliente):
        sembrar("Independencia", 5)
        sembrar("San Juan de Lurigancho", 20)

        assert cliente.get("/metricas").json()["total_historico"] == 25

    def test_pedir_un_distrito_pequeno_no_esquiva_el_k_anonimato(self, cliente):
        # El filtro no puede ser una puerta trasera: si Independencia tiene dos
        # reportes, pedir sus metricas no puede devolver "dos reportes".
        sembrar("Independencia", K_ANONIMATO - 1)

        datos = cliente.get("/metricas", params={"sector": "Independencia"}).json()

        assert datos["datos_suficientes"] is False
        assert datos["total_historico"] is None
        assert datos["reportes_periodo"] is None

    def test_un_distrito_sin_reportes_tampoco_devuelve_cifras(self, cliente):
        sembrar("San Juan de Lurigancho", 20)

        datos = cliente.get("/metricas", params={"sector": "Miraflores"}).json()

        assert datos["datos_suficientes"] is False

    def test_los_patrones_se_limitan_a_los_que_tocan_el_distrito(self, cliente):
        # Un numero que opera solo en Comas no le sirve al comite de
        # Independencia.
        for i in range(K_ANONIMATO):
            main._memoria.append(
                {
                    "sector": "Comas",
                    "fecha": date.today().isoformat(),
                    "modalidad": "extorsion",
                    "rango_monto": "0-500",
                    "hash_numero": "1" * 64,
                    "hash_cuenta": "2" * 64,
                }
            )
        for i in range(K_ANONIMATO):
            main._memoria.append(
                {
                    "sector": "Independencia" if i == 0 else "Ate",
                    "fecha": date.today().isoformat(),
                    "modalidad": "extorsion",
                    "rango_monto": "0-500",
                    "hash_numero": "3" * 64,
                    "hash_cuenta": "4" * 64,
                }
            )

        patrones = cliente.get(
            "/patrones", params={"sector": "Independencia"}
        ).json()["patrones"]

        assert len(patrones) == 1
        assert patrones[0]["id_enmascarado"].startswith("333333")

    def test_un_patron_conserva_los_otros_distritos_donde_opera(self, cliente):
        # Es la informacion mas valiosa del panel: que el numero que extorsiona
        # aca tambien opera en otras jurisdicciones. Recortarla vaciaria el
        # sentido de la funcion.
        for s in ["Independencia", "Ate", "Comas"]:
            main._memoria.append(
                {
                    "sector": s,
                    "fecha": date.today().isoformat(),
                    "modalidad": "extorsion",
                    "rango_monto": "0-500",
                    "hash_numero": "5" * 64,
                    "hash_cuenta": "6" * 64,
                }
            )

        patron = cliente.get(
            "/patrones", params={"sector": "Independencia"}
        ).json()["patrones"][0]

        assert patron["sectores"] == ["Ate", "Comas", "Independencia"]
        assert patron["repeticiones"] == 3
        assert patron["otros_sectores"] == 2

    def test_el_mapa_sigue_devolviendo_todos_los_distritos(self, cliente):
        # El mapa mantiene el contexto regional a proposito: el distrito propio
        # se destaca en el frontend, pero ver los vecinos es parte del trabajo
        # de un comite de seguridad.
        sembrar("Independencia", 4)
        sembrar("Comas", 6)

        celdas = cliente.get("/mapa").json()["celdas"]

        assert {c["sector"] for c in celdas} == {"Independencia", "Comas"}


class TestKAnonimatoEnLaBandejaDeDenuncias:
    """`/reportes` entrega una fila por caso, y el umbral se aplica igual.

    Es la unica ruta de lectura que no devuelve agregados, asi que es donde el
    k-anonimato tiene mas que perder. Estos tests son su guardia.
    """

    def test_un_sector_sobre_el_umbral_entrega_sus_filas(self, cliente):
        sembrar("Ate", 5)

        cuerpo = cliente.get("/reportes").json()

        assert len(cuerpo["reportes"]) == 5
        assert cuerpo["reportes_ocultos"] == 0

    def test_un_sector_bajo_el_umbral_no_entrega_ni_una_fila(self, cliente):
        sembrar("Miraflores", K_ANONIMATO - 1)

        cuerpo = cliente.get("/reportes").json()

        assert cuerpo["reportes"] == []
        assert cuerpo["reportes_ocultos"] == K_ANONIMATO - 1

    def test_el_sector_oculto_no_aparece_ni_con_su_nombre(self, cliente):
        sembrar("Ate", 5)
        sembrar("San Isidro", 1)

        respuesta = cliente.get("/reportes")

        assert "San Isidro" not in respuesta.text

    def test_el_filtro_por_distrito_no_esquiva_el_umbral(self, cliente):
        # Pedir explicitamente un distrito con dos reportes seria la puerta de
        # atras obvia. No se abre.
        sembrar("Ate", 5)
        sembrar("Miraflores", 2)

        cuerpo = cliente.get("/reportes?sector=Miraflores").json()

        assert cuerpo["reportes"] == []

    def test_las_filas_declaran_si_son_sinteticas(self, cliente):
        # Presentar datos de demostracion como reales es causal de
        # descalificacion. El panel necesita poder separarlos en pantalla.
        sembrar("Ate", 3, sintetico=True)
        sembrar("Ate", 3)

        modos = [r["sintetico"] for r in cliente.get("/reportes").json()["reportes"]]

        assert sorted(modos) == [False, False, False, True, True, True]


class TestLasRutasDeLecturaNoEscriben:
    def test_consultar_no_agrega_registros(self, cliente):
        sembrar("Ate", 4)

        cliente.get("/mapa")
        cliente.get("/metricas")
        cliente.get("/patrones")
        cliente.get("/reportes")

        assert len(main._memoria) == 4

    def test_no_se_puede_escribir_por_las_rutas_de_lectura(self, cliente):
        assert cliente.post("/mapa", json={}).status_code == 405
        assert cliente.post("/patrones", json={}).status_code == 405
        assert cliente.post("/reportes", json={}).status_code == 405
