CREATE DATABASE IF NOT EXISTS love_analyzer;
USE love_analyzer;

CREATE TABLE IF NOT EXISTS member (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id VARCHAR(255) NOT NULL UNIQUE,
    member_pw VARCHAR(255) NOT NULL,
    member_gen ENUM('M', 'F') NOT NULL,
    partner_gen ENUM('M', 'F') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS context (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    communication TEXT NOT NULL,
    total_score FLOAT,
    analysis_result JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES member(id) ON DELETE CASCADE
);
