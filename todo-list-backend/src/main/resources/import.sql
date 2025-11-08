CREATE TABLE todo (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task VARCHAR(255) NOT NULL,
    priority VARCHAR(10) NOT NULL
);

INSERT INTO todo (id, task, priority) VALUES (1, 'Implement loading - frontend only', 'LOW');
INSERT INTO todo (id, task, priority) VALUES (2, 'Implement search - frontend only', 'MEDIUM');
INSERT INTO todo (id, task, priority) VALUES (3, 'Implement delete on click - frontend only', 'LOW');
INSERT INTO todo (id, task, priority) VALUES (4, 'Replace mock service by integrating backend', 'HIGH');
