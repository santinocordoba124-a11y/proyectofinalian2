class sistematurno {

    constructor() {
        this.pacientes = [];
        this.turnos = [];
        this.cargardatos();
    }

    cargardatos() {

        let paciente = localStorage.getItem("pacientes");
        let turno = localStorage.getItem("turnos");

        if (paciente != null) {
            let datosPacientes = JSON.parse(paciente);

            this.pacientes = datosPacientes.map(p =>
                new pacienteClase(
                    p.nombre, p.apellido, p.edad,
                    p.dni, p.telefono, p.sexo
                )
            );
        }

        if (turno != null) {
            let datosTurnos = JSON.parse(turno);

            this.turnos = datosTurnos.map(t => {

                let persona = this.buscarpaciente(t.dni);

                let nuevo = new Turno(
                    t.Codigo,
                    t.Tipo,
                    t.Fecha,
                    t.Especialidad,
                    persona,
                    t.Hora
                );

                nuevo.Estado = t.Estado || "Pendiente";

                return nuevo;
            });
        }
    }

    guardarDatos() {

        localStorage.setItem(
            "pacientes",
            JSON.stringify(this.pacientes)
        );

        let datosTurnos = this.turnos.map(t => ({
            Codigo: t.getCodigo(),
            Tipo: t.getTipo(),
            Fecha: t.getFecha(),
            Especialidad: t.getEspecialidad(),
            dni: t.getPaciente() ? t.getPaciente().getdni() : "",
            Hora: t.getHora(),
            Estado: t.getEstado()
        }));

        localStorage.setItem(
            "turnos",
            JSON.stringify(datosTurnos)
        );
    }

    // PACIENTES

    buscarpaciente(dni) {

        for (let i = 0; i < this.pacientes.length; i++) {

            if (this.pacientes[i].getdni() == dni) {
                return this.pacientes[i];
            }
        }

        return null;
    }

    registrarpaciente(persona) {

        if (this.buscarpaciente(persona.getdni()) != null) {
            return false;
        }

        this.pacientes.push(persona);
        this.guardarDatos();

        return true;
    }

    // TURNOS

    buscarturno(id) {

        for (let i = 0; i < this.turnos.length; i++) {

            if (this.turnos[i].getCodigo() == id) {
                return this.turnos[i];
            }
        }

        return null;
    }

    listaturnos() {
        return this.turnos;
    }

    listaturnospordni(dni) {

        let resultado = [];

        for (let i = 0; i < this.turnos.length; i++) {

            let persona = this.turnos[i].getPaciente();

            if (persona && persona.getdni() == dni) {
                resultado.push(this.turnos[i]);
            }
        }

        return resultado;
    }

    // VERIFICAR HORARIO DISPONIBLE

    horariodisponible(especialidad, fecha, hora, idexcluir = null) {

        for (let i = 0; i < this.turnos.length; i++) {

            let tActual = this.turnos[i];

            if (
                tActual.getCodigo() != idexcluir &&
                tActual.getEspecialidad() == especialidad &&
                tActual.getFecha() == fecha &&
                tActual.getHora() == hora &&
                tActual.getEstado() != "Cancelado"
            ) {
                return false;
            }
        }

        return true;
    }

    // REGISTRAR TURNO

    registrarturno(turno) {

        if (
            !this.horariodisponible(
                turno.getEspecialidad(),
                turno.getFecha(),
                turno.getHora()
            )
        ) {
            return false;
        }

        this.turnos.push(turno);
        this.guardarDatos();

        return true;
    }

    // MODIFICAR TURNO

    modificarturno(id, nuevosDatos) {

        let turno = this.buscarturno(id);

        if (turno == null || turno.getEstado() == "Cancelado") {
            return false;
        }

        if (
            !this.horariodisponible(
                nuevosDatos.especialidad,
                nuevosDatos.fecha,
                nuevosDatos.hora,
                id
            )
        ) {
            return false;
        }

        turno.setTipo(nuevosDatos.tipo);
        turno.setFecha(nuevosDatos.fecha);
        turno.setHora(nuevosDatos.hora);
        turno.setEspecialidad(nuevosDatos.especialidad);

        this.guardarDatos();

        return true;
    }

    // CANCELAR TURNO

    cancelarturno(id) {

        let turno = this.buscarturno(id);

        if (turno == null || turno.getEstado() == "Cancelado") {
            return false;
        }

        turno.setEstado("Cancelado");

        this.guardarDatos();

        return true;
    }

    // ELIMINAR TURNO

    eliminarturno(id) {

        for (let i = 0; i < this.turnos.length; i++) {

            if (this.turnos[i].getCodigo() == id) {

                this.turnos.splice(i, 1);
                this.guardarDatos();

                return true;
            }
        }

        return false;
    }

    // GENERAR CODIGO

    generarCodigo() {

        let mayor = 0;

        for (let i = 0; i < this.turnos.length; i++) {

            if (this.turnos[i].getCodigo() > mayor) {
                mayor = this.turnos[i].getCodigo();
            }
        }

        return mayor + 1;
    }
}


// ==========================================
// CLASE PACIENTE
// ==========================================

class pacienteClase {

    constructor(nombre, apellido, edad, dni, telefono, sexo) {

        this.nombre = nombre;
        this.apellido = apellido;
        this.edad = edad;
        this.dni = dni;
        this.telefono = telefono;
        this.sexo = sexo;
    }

    getnombre() { return this.nombre; }
    getapellido() { return this.apellido; }
    getedad() { return this.edad; }
    getdni() { return this.dni; }
    gettelefono() { return this.telefono; }
    getsexo() { return this.sexo; }

    setnombre(nombre) { this.nombre = nombre; }
    setapellido(apellido) { this.apellido = apellido; }
    setedad(edad) { this.edad = edad; }
    setdni(dni) { this.dni = dni; }
    settelefono(telefono) { this.telefono = telefono; }
    setsexo(sexo) { this.sexo = sexo; }
}


// ==========================================
// CLASE TURNO
// ==========================================

class Turno {

    constructor(Codigo, Tipo, Fecha, Especialidad, Paciente, Hora) {

        this.Codigo = Codigo;
        this.Tipo = Tipo;
        this.Fecha = Fecha;
        this.Especialidad = Especialidad;
        this.Paciente = Paciente;
        this.Hora = Hora;
        this.Estado = "Pendiente";
    }

    getCodigo() { return this.Codigo; }
    getTipo() { return this.Tipo; }
    getFecha() { return this.Fecha; }
    getEspecialidad() { return this.Especialidad; }
    getPaciente() { return this.Paciente; }
    getHora() { return this.Hora; }
    getEstado() { return this.Estado; }

    setCodigo(Codigo) { this.Codigo = Codigo; }
    setTipo(Tipo) { this.Tipo = Tipo; }
    setFecha(Fecha) { this.Fecha = Fecha; }
    setEspecialidad(Especialidad) { this.Especialidad = Especialidad; }
    setPaciente(Paciente) { this.Paciente = Paciente; }
    setHora(Hora) { this.Hora = Hora; }
    setEstado(Estado) { this.Estado = Estado; }
}


// ==========================================
// CREAR OBJETO DEL SISTEMA
// ==========================================

const sistema = new sistematurno();


// ==========================================
// CONECTAR BOTONES
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    let botonPedir = document.getElementById("btnPedir");

    if (botonPedir) {
        botonPedir.addEventListener("click", pedirTurno);
    }

    let tabla = document.getElementById("tablaTurnos");

    if (tabla) {

        mostrarTurnos();

        document.getElementById("btnBuscar").addEventListener("click", buscarTurnos);

        document.getElementById("btnBorrar").addEventListener("click", borrarTurno);

        document.getElementById("btnConfigurar").addEventListener("click", configurarTurno);

        document.getElementById("btnVer").addEventListener("click", mostrarTurnos);
    }
});


// ==========================================
// PEDIR TURNO
// ==========================================

function pedirTurno() {

    let nombre = document.getElementById("nombre").value.trim();
    let apellido = document.getElementById("apellido").value.trim();
    let edad = document.getElementById("edad").value;
    let dni = document.getElementById("dni").value.trim();
    let telefono = document.getElementById("telefono").value.trim();
    let sexo = document.getElementById("sexo").value;
    let fecha = document.getElementById("fecha").value;
    let hora = document.getElementById("hora").value;
    let especialidad = document.getElementById("especialidad").value;
    let tipo = document.getElementById("tipo").value;

    let mensaje = document.getElementById("mensaje");

    if (
        !nombre || !apellido || !edad || !dni ||
        !telefono || !fecha || !hora
    ) {
        mensaje.textContent = "Complete todos los campos.";
        return;
    }

    if (Number(edad) <= 0 || Number(dni) <= 0) {
        mensaje.textContent = "Ingrese una edad y DNI válidos.";
        return;
    }

    if (fecha < new Date().toLocaleDateString("en-CA")) {
        mensaje.textContent = "Seleccione una fecha válida.";
        return;
    }

    if (!sistema.horariodisponible(especialidad, fecha, hora)) {
        mensaje.textContent = "Ese horario ya está ocupado.";
        return;
    }

    let persona = sistema.buscarpaciente(dni);

    if (persona == null) {

        persona = new pacienteClase(
            nombre,
            apellido,
            Number(edad),
            dni,
            telefono,
            sexo
        );

        sistema.registrarpaciente(persona);
    }

    let codigo = sistema.generarCodigo();

    let nuevoTurno = new Turno(
        codigo,
        tipo,
        fecha,
        especialidad,
        persona,
        hora
    );

    if (sistema.registrarturno(nuevoTurno)) {

        mensaje.textContent =
            "¡Turno registrado correctamente! Código: " + codigo;

        document.getElementById("nombre").value = "";
        document.getElementById("apellido").value = "";
        document.getElementById("edad").value = "";
        document.getElementById("dni").value = "";
        document.getElementById("telefono").value = "";
        document.getElementById("fecha").value = "";
        document.getElementById("hora").value = "";

    } else {

        mensaje.textContent = "No se pudo registrar el turno.";
    }
}


// ==========================================
// MOSTRAR TURNOS
// ==========================================

function mostrarTurnos(lista = sistema.listaturnos()) {

    let tabla = document.getElementById("tablaTurnos");

    if (!tabla) return;

    tabla.innerHTML = "";

    if (lista.length == 0) {

        tabla.innerHTML =
            "<tr><td colspan='7'>No hay turnos registrados.</td></tr>";

        return;
    }

    lista.forEach(t => {

        let fila = document.createElement("tr");

        let persona = t.getPaciente();

        let nombrePaciente = persona
            ? persona.getnombre() + " " + persona.getapellido()
            : "Paciente no encontrado";

        let fecha = t.getFecha().split("-").reverse().join("/");

        let datos = [
            t.getCodigo(),
            nombrePaciente,
            t.getEspecialidad(),
            "Sin asignar",
            fecha,
            t.getHora(),
            t.getEstado()
        ];

        datos.forEach(dato => {

            let celda = document.createElement("td");

            celda.textContent = dato;

            fila.appendChild(celda);
        });

        tabla.appendChild(fila);
    });
}


// ==========================================
// BUSCAR TURNOS
// ==========================================

function buscarTurnos() {

    let dni = prompt("Ingrese el DNI del paciente:");

    if (dni == null || dni.trim() == "") return;

    let resultado = sistema.listaturnospordni(dni);

    mostrarTurnos(resultado);

    if (resultado.length == 0) {
        alert("No se encontraron turnos.");
    }
}


// ==========================================
// BORRAR TURNO
// ==========================================

function borrarTurno() {

    let codigo = prompt("Ingrese el código del turno:");

    if (codigo == null || codigo.trim() == "") return;

    if (sistema.eliminarturno(codigo)) {
        alert("Turno eliminado correctamente.");
    } else {
        alert("No se encontró ese turno.");
    }

    mostrarTurnos();
}


// ==========================================
// CONFIGURAR TURNO
// ==========================================

function configurarTurno() {

    let codigo = prompt("Ingrese el código del turno:");

    if (codigo == null || codigo.trim() == "") return;

    let turno = sistema.buscarturno(codigo);

    if (turno == null) {
        alert("No se encontró el turno.");
        return;
    }

    let fecha = prompt("Nueva fecha (AAAA-MM-DD):", turno.getFecha());

    if (fecha == null) return;

    let hora = prompt("Nueva hora:", turno.getHora());

    if (hora == null) return;

    let especialidad = prompt(
        "Nueva especialidad:",
        turno.getEspecialidad()
    );

    if (especialidad == null) return;

    let tipo = prompt("Nuevo tipo:", turno.getTipo());

    if (tipo == null) return;

    let resultado = sistema.modificarturno(codigo, {
        fecha: fecha,
        hora: hora,
        especialidad: especialidad,
        tipo: tipo
    });

    if (resultado) {
        alert("Turno modificado correctamente.");
    } else {
        alert("No se pudo modificar el turno.");
    }

    mostrarTurnos();
}