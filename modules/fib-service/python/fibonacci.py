def run():
    terms = [0, 1]
    for _ in range(2, 50):
        terms.append(terms[-1] + terms[-2])

    return f"Computed {len(terms)} terms. Last value: {terms[-1]}"
