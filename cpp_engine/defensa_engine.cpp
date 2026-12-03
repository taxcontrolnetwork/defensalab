#include <iostream>
#include <string>
#include <vector>

struct CasoDefensa {
    std::string codigo;
    int puntaje;
};

int calcularPuntajeTotal(const std::vector<CasoDefensa>& casos) {
    int total = 0;
    for (const auto& c : casos) {
        total += c.puntaje;
    }
    return total;
}

int main() {
    std::vector<CasoDefensa> casos = {
        {"DEF-01", 25},
        {"DEF-02", 30}
    };
    std::cout << "Motor C++ DefensaLab listo. Puntaje base: "
              << calcularPuntajeTotal(casos) << std::endl;
    return 0;
}
