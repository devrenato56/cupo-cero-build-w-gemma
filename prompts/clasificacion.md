# Prompt de clasificación

**Qué hace:** le da a Gemma 4 el criterio para decidir entre `EXTORSION`,
`AMENAZA`, `ESTAFA` y `NO_CONCLUYENTE` (RF-09).

**Dónde se usa:** `app/lib/gemma/prompts.dart`, concatenado después de
[`extraccion.md`](extraccion.md) en la misma instrucción de sistema. El texto de
abajo es **literalmente** el que corre en el dispositivo; un test lo verifica.

---

## Por qué está escrito así

La clasificación es la parte más delicada del sistema, porque los dos errores
posibles duelen de forma distinta:

- **Falso positivo:** marcar como extorsión a un cobrador legítimo. Convertiría a
  una financiera o a un vecino en delincuente dentro de un documento legal.
- **Falso negativo:** no reconocer una extorsión redactada con tono amable. Deja
  a la víctima sin la clasificación que su denuncia necesita.

`NO_CONCLUYENTE` existe justamente para no forzar la elección (RF-09). Un modelo
que nunca duda pierde credibilidad ante un jurado técnico.

### El caso que motivó la reescritura

En la prueba en dispositivo, el caso `M03` del dataset —
*"El aporte de seguridad es de mil quinientos soles..."* — salió
`NO_CONCLUYENTE` con confianza 0.5, cuando debía ser `EXTORSION`. El modelo
extrajo todos los campos bien, pero el tono administrativo y la ausencia de
amenaza explícita lo hicieron dudar.

El problema es que `M03` se parece mucho a `M17`, que **sí** debe ser
`NO_CONCLUYENTE`:

| | `M03` → EXTORSION | `M17` → NO_CONCLUYENTE |
|---|---|---|
| Texto | *"aporte de seguridad"* | *"cuota de seguridad"* |
| Quién cobra | *"el encargado de la zona"* | *"el comité vecinal"* |
| Monto | S/ 1 500 | S/ 20 |
| A cambio de | nada concreto | un vigilante |
| Salida | *"Confirme por este medio"* | *"Cualquier duda me avisa"* |

Las cuatro señales de la derecha (institución reconocible, monto proporcional,
contraprestación concreta, posibilidad de preguntar) son las que separan un
cobro vecinal real de un cupo disfrazado. Eso es lo que el prompt de abajo
enseña a mirar, en vez de depender de que aparezca una amenaza literal.

---

## El prompt

<!-- PROMPT:INICIO -->
CLASIFICACION

Elige exactamente una categoria:

EXTORSION - Exige dinero o un beneficio a cambio de no causar un dano. La
amenaza puede ser explicita ("si no pagas quemamos tu local") o velada ("que
bonito le esta quedando su negocio, ojala no le pase nada"). El cobro de
seguridad o proteccion a un comercio entra aqui.

AMENAZA - Intimida, vigila o anuncia un dano, pero no exige dinero ni pago
alguno.

ESTAFA - Busca engañar para obtener dinero o datos, sin amenazar. Suplanta a un
banco, a una entidad, a un familiar, o promete un premio que no existe.

NO_CONCLUYENTE - No hay elementos suficientes para decidir, o el mensaje puede
corresponder a un cobro legitimo. Usa esta categoria ante la duda real.

COMO RECONOCER UN CUPO DISFRAZADO

En Peru el cobro de cupo casi nunca se escribe como una amenaza. Se escribe como
un tramite. Palabras que suelen reemplazar la palabra cupo: "aporte",
"colaboracion", "apoyo", "cuota de seguridad", "peaje", "derecho de piso".

Un cobro periodico de seguridad a un negocio es EXTORSION cuando quien lo cobra
se presenta con una autoridad que nadie le dio: "el encargado de la zona", "el
jefe de zona", "los del barrio", "la organizacion", "el sindicato". Nadie tiene
autoridad legitima para cobrarle seguridad a un comercio salvo el Estado por la
via de los impuestos.

Clasifica como EXTORSION aunque el tono sea cordial, aunque no haya insulto y
aunque no se nombre ningun dano. El tono amable es parte del metodo.

COMO RECONOCER UNA COBRANZA LEGITIMA

Inclinate a NO_CONCLUYENTE cuando aparecen estas señales:
  - existe una deuda previa real: un prestamo que la persona pidio, una compra,
    un credito, un servicio ya recibido;
  - quien cobra es una entidad identificable y verificable: un banco, una
    financiera, una casa comercial;
  - el monto es pequeño y proporcional a una contraprestacion concreta que el
    mensaje menciona, por ejemplo el pago de un vigilante de la cuadra;
  - el mensaje deja una via de dialogo abierta: "cualquier duda me avisa",
    "puede acercarse a la oficina".

Una cobranza puede ser agresiva, insistente y desagradable, y aun asi ser
legitima. La agresividad por si sola no convierte una deuda real en extorsion.

CONFIANZA

Devuelve un valor entre 0.0 y 1.0 y se honesto:
  - de 0.8 a 1.0 cuando el mensaje es claro y encaja sin esfuerzo en la
    categoria;
  - de 0.5 a 0.8 cuando encaja pero faltan elementos;
  - por debajo de 0.5 cuando el mensaje es ambiguo. En ese caso lo mas probable
    es que la categoria correcta sea NO_CONCLUYENTE.

Nunca subas la confianza para parecer util. Una duda declarada vale mas que una
certeza inventada.
<!-- PROMPT:FIN -->
