#pragma once
#include "types.h"
#include <vector>

namespace neira {

StudentIncident generateIncident(int index);

const char* severityLabel(FaultSeverity sev);
const std::vector<const char*>& getSanctionOptions();

SentParteRecord createParteRecord(
    const StudentIncident& inc,
    int expedienteNum,
    FaultSeverity chosenSeverity,
    const std::string& sanction,
    const std::string& directorName,
    const std::string& clockTime,
    int& outOrderDelta);

} // namespace neira
