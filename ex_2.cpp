#include <iostream>
#include <cstring>

using namespace std;

int main() {
    char s[101], cuvinte[101][101], original[101][101], *p;
    int nrc = 0;
    bool modificat = false;

    cin.getline(s, 101);

    char copie[101];
    strcpy(copie, s);

    p = strtok(copie, " ");
    while (p != NULL) {
        strcpy(cuvinte[nrc], p);
        strcpy(original[nrc], p);
        nrc++;
        p = strtok(NULL, " ");
    }

    for (int i = 0; i < nrc; i++) {
        int lg = strlen(cuvinte[i]);
        if (lg % 2 != 0) {
            char aux[101];
            strcpy(aux, cuvinte[i]);
            strrev(aux);

            if (strcmp(cuvinte[i], aux) != 0) {
                for (int j = 0; j < nrc; j++) {
                    if (strcmp(original[j], aux) == 0) {
                        strcpy(cuvinte[i], aux);
                        modificat = true;
                        break;
                    }
                }
            }
        }
    }

    if (modificat) {
        for (int i = 0; i < nrc; i++) {
            cout << cuvinte[i] << (i == nrc - 1 ? "" : " ");
        }
    } else {
        cout << "nu exista";
    }

    return 0;
}