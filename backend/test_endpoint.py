"""Tests del endpoint completo, sobre HTTP.

`test_schemas.py` prueba el contrato de datos; esto prueba que el servicio se
comporte como debe cuando le llega una peticion real: que rechace con 422 lo
que no corresponde, que no escriba nada cuando rechaza, y que limite el abuso.

Correr con:  .venv/Scripts/python.exe -m pytest -v
"""

import pytest
from fastapi.testclient import TestClient

import main
from main import app

HASH_A = "a" * 64
HASH_B = "b" * 64


@pytest.fixture
def cliente():
    """Cliente con el almacen y el contador de envios en limpio."""
    main._memoria.clear()
    main._envios.clear()
    return TestClient(app)


def aporte_valido(**cambios):
    base = {
        "sector": "San Juan de Lurigancho",
        "fecha": "2026-07-15",
        "modalidad": "extorsion",
        "rango_monto": "500-1500",
        "hash_numero": HASH_A,
        "hash_cuenta": HASH_B,
    }
    base.update(cambios)
    return base


class TestSalud:
    def test_responde(self, cliente):
        respuesta = cliente.get("/health")

        assert respuesta.status_code == 200
        assert respuesta.json()["ok"] is True


class TestAporteValido:
    def test_se_acepta_y_se_registra(self, cliente):
        respuesta = cliente.post("/aporte", json=aporte_valido())

        assert respuesta.status_code == 201
        assert respuesta.json() == {"registrado": True}
        assert len(main._memoria) == 1

    def test_se_agrega_la_marca_de_recepcion(self, cliente):
        cliente.post("/aporte", json=aporte_valido())

        assert "recibido_en" in main._memoria[0]

    def test_lo_guardado_no_tiene_nada_de_mas(self, cliente):
        cliente.post("/aporte", json=aporte_valido())

        assert set(main._memoria[0]) == {
            "sector",
            "fecha",
            "modalidad",
            "rango_monto",
            "hash_numero",
            "hash_cuenta",
            "recibido_en",
        }


class TestRechazoDeCamposExtra:
    """Lo mismo que en test_schemas, pero comprobado sobre HTTP real."""

    @pytest.mark.parametrize(
        "campo,valor",
        [
            ("texto_mensaje", "Son 500 soles o quemamos tu local"),
            ("imagen_base64", "iVBORw0KGgo..."),
            ("numero_emisor", "987654321"),
            ("uid", "firebase-uid"),
            ("latitud", -12.0464),
            ("nombre", "Maria Quispe"),
            ("dni", "40404040"),
        ],
    )
    def test_se_responde_422(self, cliente, campo, valor):
        respuesta = cliente.post("/aporte", json=aporte_valido(**{campo: valor}))

        assert respuesta.status_code == 422

    def test_no_se_escribe_nada_cuando_se_rechaza(self, cliente):
        # Lo importante no es solo el codigo de error: es que el dato prohibido
        # no llegue a tocar el almacenamiento.
        cliente.post(
            "/aporte",
            json=aporte_valido(texto_mensaje="contenido del mensaje"),
        )

        assert main._memoria == []

    def test_el_mensaje_de_error_dice_que_campo_sobra(self, cliente):
        respuesta = cliente.post("/aporte", json=aporte_valido(uid="abc"))

        assert "uid" in respuesta.text


class TestRechazoDeDatosInvalidos:
    def test_falta_un_campo(self, cliente):
        datos = aporte_valido()
        del datos["sector"]

        assert cliente.post("/aporte", json=datos).status_code == 422

    def test_numero_sin_hashear(self, cliente):
        respuesta = cliente.post(
            "/aporte", json=aporte_valido(hash_numero="987654321")
        )

        assert respuesta.status_code == 422
        assert main._memoria == []

    def test_fecha_inexistente(self, cliente):
        respuesta = cliente.post("/aporte", json=aporte_valido(fecha="2026-02-31"))

        assert respuesta.status_code == 422

    def test_cuerpo_vacio(self, cliente):
        assert cliente.post("/aporte", json={}).status_code == 422

    def test_cuerpo_que_no_es_json(self, cliente):
        respuesta = cliente.post("/aporte", content="no soy json")

        assert respuesta.status_code == 422


class TestLimiteDeEnvios:
    """RNF-19: que nadie infle el mapa de un distrito con reportes falsos."""

    def test_se_permiten_envios_hasta_el_limite(self, cliente):
        for _ in range(main.LIMITE_ENVIOS):
            respuesta = cliente.post("/aporte", json=aporte_valido())
            assert respuesta.status_code == 201

    def test_se_corta_al_pasarse(self, cliente):
        for _ in range(main.LIMITE_ENVIOS):
            cliente.post("/aporte", json=aporte_valido())

        respuesta = cliente.post("/aporte", json=aporte_valido())

        assert respuesta.status_code == 429

    def test_lo_rechazado_por_limite_no_se_guarda(self, cliente):
        for _ in range(main.LIMITE_ENVIOS + 5):
            cliente.post("/aporte", json=aporte_valido())

        assert len(main._memoria) == main.LIMITE_ENVIOS


class TestCanalUnidireccional:
    """El panel nunca consulta al movil, y ningun dato vuelve a un telefono."""

    def test_no_existe_una_ruta_para_leer_aportes(self, cliente):
        assert cliente.get("/aporte").status_code == 405

    def test_leer_reportes_nunca_devuelve_los_hashes(self, cliente):
        """`/reportes` existe, pero entrega menos de lo que recibio.

        Este test reemplaza a uno que exigia que la ruta no existiera. Existe
        desde que la bandeja de denuncias del panel necesito una fila por caso
        para poder derivarlos y asignarlos; el razonamiento esta en el docstring
        de la ruta.

        Lo que se protege ahora es lo que de verdad importa: que el hash no
        salga al navegador. SHA-256 sobre un numero de nueve digitos se recorre
        por fuerza bruta en minutos, asi que un hash entregado al cliente es un
        numero de telefono entregado al cliente.
        """
        respuesta = cliente.get("/reportes")

        assert respuesta.status_code == 200
        assert "hash_numero" not in respuesta.text
        assert "hash_cuenta" not in respuesta.text
        assert "recibido_en" not in respuesta.text
