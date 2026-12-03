#include "incidents_data.h"
#include <cstdlib>

namespace neira {

namespace {

const char* FIRST_NAMES[] = {
  "Hugo", "Lucia", "Mateo", "Sofia", "Martin", "Valeria",
  "Daniel", "Paula", "Pablo", "Alba", "Alejandro", "Carla",
  "Alvaro", "Noa", "Adrian", "Emma", "Diego", "Claudia",
  "Iker", "Marta", "Leo", "Nerea", "Aitor", "Miriam"
};

const char* LAST_NAMES[] = {
  "Garcia", "Martinez", "Lopez", "Sanchez", "Gonzalez", "Gomez",
  "Fernandez", "Moreno", "Jimenez", "Perez", "Rodriguez", "Navarro",
  "Ruiz", "Diaz", "Serrano", "Hernandez", "Munoz", "Romero"
};

const char* COURSES[] = {
  "1o ESO A", "1o ESO B", "2o ESO C", "2o ESO D", "3o ESO A",
  "3o ESO F", "4o ESO B", "4o ESO E", "1o Bachillerato A", "2o Bachillerato C"
};

struct IncidentTemplate {
  const char* teacher;
  const char* subject;
  const char* location;
  const char* title;
  const char* desc;
  const char* excuse;
  FaultSeverity severity;
  const char* sanction;
};

const IncidentTemplate TEMPLATES[] = {
  {
    "Prof. Don Ernesto", "Matematicas", "Aula 104 · Planta 1",
    "Aviones de papel en pleno examen",
    "Ha lanzado tres aviones de papel durante la prueba de algebra.",
    "Solo queria comprobar la aerodinamica del folio, director.",
    FaultSeverity::LEVE, "Amonestacion oral y aviso a familia"
  },
  {
    "Dona Pilar (Cafeteria)", "Servicio de Cafeteria", "Cafeteria · Planta Baja",
    "Guerra de migas en la barra",
    "Organizo una lluvia de migas de bocadillo junto a las maquinas.",
    "Se me resbalo el bocadillo entero mientras saludaba!",
    FaultSeverity::LEVE, "Limpieza o reparacion del aula"
  },
  {
    "Prof. Don Miguel", "Educacion Fisica", "Gran Estadio Principal",
    "Entrada dura sin balon en el partido",
    "Realizo una entrada temeraria en el area y protesto al arbitro.",
    "Iba al balon claramente, el cesped estaba muy rapido.",
    FaultSeverity::GRAVE, "Parte grave y llamada inmediata a padres"
  },
  {
    "Socorrista Don Marcos", "Seguridad Acuatica", "Piscina Olimpica",
    "Salto mortal desde la corchera",
    "Salto corriendo al borde de la calle 4 ignorando los avisos.",
    "Me dijeron que parecia una prueba olimpica!",
    FaultSeverity::GRAVE, "Parte grave y retirada de recreo (3 dias)"
  },
  {
    "Prof. Don Alberto", "Informatica", "Aula Informatica · Planta 3",
    "Desconexion de red en laboratorio",
    "Desconecto el switch del aula para evitar entregar la practica.",
    "Fui a enchufar el cargador y tire del cable equivocado.",
    FaultSeverity::MUY_GRAVE, "Expulsion temporal de 1 a 3 dias"
  },
  {
    "Dona Encarna (Conserjeria)", "Guardia de Pasillo", "Parque Atracciones 7x",
    "Subirse sin turno a la Noria Gigante",
    "Salto la valla de seguridad de la noria en horario de clase.",
    "Queria ver todo el instituto desde arriba para geografia.",
    FaultSeverity::MUY_GRAVE, "Expediente disciplinario y citacion urgente"
  }
};

const std::vector<const char*> SANCTIONS = {
  "Amonestacion oral y aviso a familia",
  "Limpieza o reparacion del aula",
  "Parte grave y llamada inmediata a padres",
  "Parte grave y retirada de recreo (3 dias)",
  "Expulsion temporal de 1 a 3 dias",
  "Expediente disciplinario y citacion urgente"
};

} // namespace

StudentIncident generateIncident(int index) {
  const int fnCount = static_cast<int>(sizeof(FIRST_NAMES) / sizeof(FIRST_NAMES[0]));
  const int lnCount = static_cast<int>(sizeof(LAST_NAMES) / sizeof(LAST_NAMES[0]));
  const int cCount = static_cast<int>(sizeof(COURSES) / sizeof(COURSES[0]));
  const int tCount = static_cast<int>(sizeof(TEMPLATES) / sizeof(TEMPLATES[0]));

  const unsigned int seed = static_cast<unsigned int>(index * 2654435761u);
  const auto& tpl = TEMPLATES[(seed >> 3) % tCount];

  StudentIncident inc;
  inc.id = "vita_inc_" + std::to_string(index);
  inc.studentName = std::string(FIRST_NAMES[seed % fnCount]) + " " +
                    LAST_NAMES[(seed / 7) % lnCount];
  inc.course = COURSES[(seed / 13) % cCount];
  inc.teacherName = tpl.teacher;
  inc.subject = tpl.subject;
  inc.location = tpl.location;
  inc.incidentTitle = tpl.title;
  inc.description = tpl.desc;
  inc.studentExcuse = tpl.excuse;
  inc.recommendedSeverity = tpl.severity;
  inc.recommendedSanction = tpl.sanction;
  return inc;
}

const char* severityLabel(FaultSeverity sev) {
  switch (sev) {
    case FaultSeverity::LEVE: return "Falta Leve";
    case FaultSeverity::GRAVE: return "Falta Grave";
    case FaultSeverity::MUY_GRAVE: return "Falta Muy Grave";
  }
  return "Falta Leve";
}

const std::vector<const char*>& getSanctionOptions() {
  return SANCTIONS;
}

SentParteRecord createParteRecord(
    const StudentIncident& inc,
    int expedienteNum,
    FaultSeverity chosenSeverity,
    const std::string& sanction,
    const std::string& directorName,
    const std::string& clockTime,
    int& outOrderDelta) {
  const int diff = std::abs(static_cast<int>(chosenSeverity) - static_cast<int>(inc.recommendedSeverity));
  outOrderDelta = (diff == 0) ? 4 : (diff == 1 ? 1 : -3);

  SentParteRecord rec;
  rec.id = "parte_vita_" + std::to_string(expedienteNum) + "_" + inc.id;
  rec.expedienteNumber = expedienteNum;
  rec.studentName = inc.studentName;
  rec.course = inc.course;
  rec.incidentTitle = inc.incidentTitle;
  rec.severity = chosenSeverity;
  rec.sanction = sanction;
  rec.principalNotes = "Firmado desde pantalla tactil PS Vita por Dir. " + directorName + ".";
  rec.signedBy = "Dir. " + directorName;
  rec.timestamp = clockTime;

  if (chosenSeverity == FaultSeverity::LEVE) {
    rec.parentReply = "Recibido, director. Hablaremos hoy mismo con " + inc.studentName + ".";
  } else if (chosenSeverity == FaultSeverity::GRAVE) {
    rec.parentReply = "Gracias por avisarnos. Mañana acudimos a tutoria sin falta.";
  } else {
    rec.parentReply = "Comprendemos la gravedad. Acudiremos inmediatamente a Direccion.";
  }
  return rec;
}

} // namespace neira
