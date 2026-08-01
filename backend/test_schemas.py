"""Tests del contrato de privacidad del endpoint.

Estos tests no verifican que el codigo funcione: verifican que **no acepte**
lo que no debe. Son la demostracion ejecutable de la promesa del proyecto, y
si alguno falla, el sistema dejo de cumplir lo que dice de si mismo.

Correr con:  .venv/Scripts/python.exe -m pytest -v
"""

from datetime import date, timedelta

import pytest
from pydantic import ValidationError

from schemas import AporteAnonimo

HASH_A = "a" * 64
HASH_B = "b" * 64


def aporte_valido(**cambios):
    """Un aporte correcto, con los campos que se quieran sobrescribir."""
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


class TestLoQueSiSeAcepta:
    def test_un_aporte_bien_formado_pasa(self):
        aporte = AporteAnonimo(**aporte_valido())

        assert aporte.sector == "San Juan de Lurigancho"
        assert aporte.modalidad == "extorsion"

    def test_los_cuatro_rangos_de_monto_del_contrato(self):
        for rango in ["0-500", "500-1500", "1500-5000", "5000+"]:
            AporteAnonimo(**aporte_valido(rango_monto=rango))

    def test_las_cuatro_modalidades_del_contrato(self):
        for modalidad in ["extorsion", "amenaza", "estafa", "no_concluyente"]:
            AporteAnonimo(**aporte_valido(modalidad=modalidad))


class TestCamposExtra:
    """La garantia central: nada que no este en el contrato entra.

    Cada uno de estos tests representa una fuga concreta que el sistema
    promete que no puede ocurrir.
    """

    @pytest.mark.parametrize(
        "campo,valor",
        [
            ("texto_mensaje", "Son 500 soles o quemamos tu local"),
            ("imagen", "iVBORw0KGgoAAAANSUhEUg..."),
            ("numero_emisor", "987654321"),
            ("cuenta_destino", "19112345678055"),
            ("uid", "firebase-uid-del-dispositivo"),
            ("latitud", -12.0464),
            ("longitud", -77.0428),
            ("nombre", "Maria Quispe"),
            ("dni", "40404040"),
            ("telefono", "999888777"),
            ("monto_exacto", 1500),
        ],
    )
    def test_se_rechaza_cualquier_campo_de_mas(self, campo, valor):
        with pytest.raises(ValidationError) as error:
            AporteAnonimo(**aporte_valido(**{campo: valor}))

        assert "extra" in str(error.value).lower()

    def test_se_rechaza_aunque_los_seis_campos_validos_esten_bien(self):
        # El paquete es correcto salvo por un campo colado. Se rechaza entero:
        # no se guarda una version "limpia" descartando el sobrante.
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(texto_original="mensaje completo"))


class TestCamposFaltantes:
    @pytest.mark.parametrize(
        "campo",
        [
            "sector",
            "fecha",
            "modalidad",
            "rango_monto",
            "hash_numero",
            "hash_cuenta",
        ],
    )
    def test_los_seis_campos_son_obligatorios(self, campo):
        datos = aporte_valido()
        del datos[campo]

        with pytest.raises(ValidationError):
            AporteAnonimo(**datos)


class TestHashes:
    def test_se_rechaza_un_numero_en_claro(self):
        # El caso que mas importa: si alguien manda el numero sin hashear, no
        # entra.
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(hash_numero="987654321"))

    def test_se_rechaza_un_hash_corto(self):
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(hash_numero="a" * 63))

    def test_se_rechaza_un_hash_largo(self):
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(hash_numero="a" * 65))

    def test_se_rechaza_hexadecimal_en_mayusculas(self):
        # El contrato dice minusculas. Aceptar las dos formas haria que el
        # mismo numero produjera dos hashes distintos y el panel no reconoceria
        # el patron recurrente.
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(hash_numero="A" * 64))

    def test_se_rechazan_caracteres_no_hexadecimales(self):
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(hash_cuenta="z" * 64))


class TestFecha:
    def test_se_rechaza_otro_formato(self):
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(fecha="15/07/2026"))

    def test_se_rechaza_una_fecha_que_no_existe(self):
        # Tiene la forma correcta y no es una fecha. Sin esta validacion
        # entraria a Firestore y apareceria como un hueco raro en el panel.
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(fecha="2026-02-31"))

    def test_se_rechaza_un_mes_inexistente(self):
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(fecha="2026-13-01"))

    def test_se_rechaza_una_fecha_futura(self):
        manana = (date.today() + timedelta(days=1)).isoformat()

        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(fecha=manana))

    def test_hoy_se_acepta(self):
        AporteAnonimo(**aporte_valido(fecha=date.today().isoformat()))


class TestSector:
    def test_se_normalizan_los_espacios(self):
        aporte = AporteAnonimo(**aporte_valido(sector="  San   Borja  "))

        assert aporte.sector == "San Borja"

    def test_se_aceptan_nombres_reales_de_distritos(self):
        for nombre in [
            "Villa El Salvador",
            "Cercado de Lima",
            "Lurigancho-Chosica",
            "Jesus Maria",
        ]:
            AporteAnonimo(**aporte_valido(sector=nombre))

    def test_se_rechaza_contenido_que_no_es_un_sector(self):
        # El sector se muestra tal cual en el panel de la municipalidad.
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(sector="<script>alert(1)</script>"))

    def test_se_rechaza_un_sector_vacio(self):
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(sector=""))


class TestValoresFueraDelContrato:
    def test_se_rechaza_una_modalidad_inventada(self):
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(modalidad="secuestro"))

    def test_se_rechaza_un_rango_de_monto_inventado(self):
        with pytest.raises(ValidationError):
            AporteAnonimo(**aporte_valido(rango_monto="10000-20000"))


class TestLoQueSaleHaciaFirestore:
    def test_solo_se_escriben_los_seis_campos(self):
        guardado = AporteAnonimo(**aporte_valido()).model_dump()

        assert set(guardado) == {
            "sector",
            "fecha",
            "modalidad",
            "rango_monto",
            "hash_numero",
            "hash_cuenta",
        }
