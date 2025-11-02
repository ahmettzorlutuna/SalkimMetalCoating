import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth.js';
import { Form, Button, Alert, Container, Card } from 'react-bootstrap';

function LoginPage(){

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);

    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const  response = await axios.post('http://localhost:3000/api/auth/login', {
                username: username,
                password: password
            });

            login(response.data);
            navigate('/dashboard');
        } catch (error) {
            if(error.response) {
                setError(error.response.data.message);
            }else{
                setError("Sunucuya baglanirken bir hata olustu.");
            }
        }
    };
    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
            <Card style={{ width: '25rem' }}>
                <Card.Body>
                    <Card.Title className="text-center mb-4">Giris Yap</Card.Title>
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3" controlId="fromUserName">
                            <Form.Label>Kullanici Adi</Form.Label>
                            <Form.Control 
                                type="text" 
                                placeholder="Kullanici adinizi girin" 
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required 
                            />
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="formPassword">
                            <Form.Label>Sifre</Form.Label>
                            <Form.Control
                                type="password"
                                placeholder="Sifrenizi girin"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </Form.Group>
                        <Alert variant="danger" show={error !== null}>{error}</Alert>
                        <div className='d-grid'>
                            <Button variant="primary" type="submit">
                                Giris Yap
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    )
}

export default LoginPage;